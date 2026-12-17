from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import Product, Promo
from ..schemas import ConfigOut, ProductOut

router = APIRouter(tags=["catalog"])


@router.get("/products", response_model=list[ProductOut])
def list_products(category: str | None = None, db: Session = Depends(get_db)):
    q = select(Product).where(Product.active.is_(True)).order_by(Product.name)
    if category:
        q = q.where(Product.category == category)
    return db.scalars(q).all()


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    p = db.get(Product, product_id)
    if not p or not p.active:
        raise HTTPException(404, "Producto no encontrado")
    return p


@router.get("/config", response_model=ConfigOut)
def config(db: Session = Depends(get_db)):
    promos = db.scalars(select(Promo).where(Promo.active.is_(True))).all()
    return ConfigOut(shipping_fee=settings.shipping_fee, estimated_minutes=settings.estimated_minutes, promos=promos)
