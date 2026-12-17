from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import admin_user
from ..models import Order, Product, Promo, User
from ..schemas import AdminOrderOut, AdminOrderPatch, ProductCreate, ProductOut, ProductUpdate, PromoIn, PromoOut
from ..services import award_points, serialize_admin

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(admin_user)])


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    by_status = dict(db.execute(select(Order.status, func.count()).group_by(Order.status)).all())
    revenue = db.scalar(
        select(func.coalesce(func.sum(Order.total), 0)).where(Order.status != "Cancelado", Order.payment_status.in_(["Verificado", "Contra entrega"]))
    )
    return {
        "orders_total": sum(by_status.values()),
        "orders_by_status": by_status,
        "pending_payments": db.scalar(select(func.count()).where(Order.payment_status == "En revisión")) or 0,
        "revenue": float(revenue or 0),
        "customers": db.scalar(select(func.count()).where(User.role == "customer")) or 0,
        "products": db.scalar(select(func.count()).where(Product.active.is_(True))) or 0,
    }


@router.get("/orders", response_model=list[AdminOrderOut])
def list_orders(status: str | None = None, payment_status: str | None = None, db: Session = Depends(get_db)):
    q = select(Order).order_by(Order.id.desc()).limit(200)
    if status:
        q = q.where(Order.status == status)
    if payment_status:
        q = q.where(Order.payment_status == payment_status)
    return [serialize_admin(o) for o in db.scalars(q).all()]


@router.patch("/orders/{order_id}", response_model=AdminOrderOut)
def patch_order(order_id: int, data: AdminOrderPatch, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(404, "Pedido no encontrado")
    if data.payment_status:
        order.payment_status = data.payment_status
        if data.payment_status == "Verificado" and order.status == "Recibido" and not data.status:
            order.status = "Preparando"
        if data.payment_status == "Rechazado" and not data.status:
            order.status = "Cancelado"
    if data.status:
        order.status = data.status
    award_points(order, order.user)
    db.commit()
    return serialize_admin(order)


@router.get("/orders/{order_id}/proof")
def get_proof(order_id: int, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    path = Path(settings.upload_dir) / order.proof_path if order and order.proof_path else None
    if not path or not path.is_file():
        raise HTTPException(404, "Sin comprobante")
    return FileResponse(path)


# ---- productos
@router.get("/products", response_model=list[ProductOut])
def all_products(db: Session = Depends(get_db)):
    return db.scalars(select(Product).order_by(Product.name)).all()


@router.post("/products", response_model=ProductOut, status_code=201)
def create_product(data: ProductCreate, db: Session = Depends(get_db)):
    pid = data.id or "-".join(data.name.lower().split())[:80]
    if db.get(Product, pid):
        raise HTTPException(409, "Ya existe un producto con ese id")
    p = Product(id=pid, **data.model_dump(exclude={"id"}))
    db.add(p)
    db.commit()
    return p


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: str, data: ProductUpdate, db: Session = Depends(get_db)):
    p = db.get(Product, product_id)
    if not p:
        raise HTTPException(404, "Producto no encontrado")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(p, k, v)
    db.commit()
    return p


# ---- cupones
@router.get("/promos", response_model=list[PromoOut])
def list_promos(db: Session = Depends(get_db)):
    return db.scalars(select(Promo)).all()


@router.put("/promos", response_model=PromoOut)
def upsert_promo(data: PromoIn, db: Session = Depends(get_db)):
    code = data.code.strip().upper()
    promo = db.get(Promo, code) or Promo(code=code)
    promo.rate, promo.max_discount, promo.active = data.rate, data.max_discount, data.active
    db.add(promo)
    db.commit()
    return promo
