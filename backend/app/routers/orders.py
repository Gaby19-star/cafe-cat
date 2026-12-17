import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..deps import current_user
from ..models import Order, User
from ..schemas import OrderIn, OrderOut
from ..services import MANUAL_METHODS, build_order, serialize

router = APIRouter(prefix="/orders", tags=["orders"])
ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "application/pdf": ".pdf"}


def _own(db: Session, order_id: int, user: User) -> Order:
    order = db.get(Order, order_id)
    if not order or (order.user_id != user.id and user.role != "admin"):
        raise HTTPException(404, "Pedido no encontrado")
    return order


@router.post("", response_model=OrderOut, status_code=201)
def create_order(data: OrderIn, db: Session = Depends(get_db), user: User = Depends(current_user)):
    order = build_order(db, user, data)
    db.add(order)
    db.commit()
    return serialize(order)


@router.get("/me", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(current_user)):
    rows = db.scalars(select(Order).where(Order.user_id == user.id).order_by(Order.id.desc())).all()
    return [serialize(o) for o in rows]


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    return serialize(_own(db, order_id, user))


@router.post("/{order_id}/proof", response_model=OrderOut)
async def upload_proof(
    order_id: int,
    reference: str = Form(min_length=4, max_length=60),
    bank: str = Form(max_length=60),
    phone: str = Form("", max_length=40),
    file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
    user: User = Depends(current_user),
):
    order = _own(db, order_id, user)
    if order.user_id != user.id:
        raise HTTPException(403, "Solo el dueño del pedido puede enviar el comprobante")
    if order.payment_method not in MANUAL_METHODS:
        raise HTTPException(400, "Este método de pago no requiere comprobante")
    if order.payment_status == "Verificado":
        raise HTTPException(400, "El pago ya fue verificado")

    if file is not None:
        ext = ALLOWED.get(file.content_type or "")
        if not ext:
            raise HTTPException(415, "Formato no permitido (usa JPG, PNG, WEBP o PDF)")
        content = await file.read()
        if len(content) > settings.max_upload_mb * 1024 * 1024:
            raise HTTPException(413, f"El archivo supera {settings.max_upload_mb} MB")
        folder = Path(settings.upload_dir)
        folder.mkdir(parents=True, exist_ok=True)
        name = f"{order.number}-{uuid.uuid4().hex[:10]}{ext}"
        (folder / name).write_bytes(content)
        order.proof_path = name

    order.reference, order.bank, order.sender_phone = reference.strip(), bank, phone
    order.payment_status = "En revisión"
    db.commit()
    return serialize(order)
