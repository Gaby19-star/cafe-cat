import secrets
from decimal import ROUND_HALF_UP, Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .models import Order, OrderItem, Product, Promo, User
from .schemas import AdminOrderOut, OrderIn, OrderOut

SIZE_MULTIPLIER = {"S": Decimal("0.9"), "M": Decimal("1"), "L": Decimal("1.25")}
MANUAL_METHODS = {"Pago móvil", "Transferencia", "Zelle"}
STATUS_FLOW = ["Recibido", "Preparando", "En camino", "Entregado"]
CENT = Decimal("0.01")


def money(v) -> Decimal:
    return Decimal(v).quantize(CENT, rounding=ROUND_HALF_UP)


def build_order(db: Session, user: User, data: OrderIn) -> Order:
    """El servidor es la única fuente de precios: ignora cualquier total enviado por el cliente."""
    ids = {line.product_id for line in data.items}
    products = {p.id: p for p in db.scalars(select(Product).where(Product.id.in_(ids), Product.active.is_(True)))}
    missing = ids - products.keys()
    if missing:
        raise HTTPException(422, f"Producto no disponible: {', '.join(sorted(missing))}")

    order = Order(
        number=f"CC-{secrets.randbelow(9000) + 1000}",
        user_id=user.id,
        address_title=data.address_title,
        address_details=data.address_details,
        payment_method=data.payment_method,
        estimated_minutes=settings.estimated_minutes,
    )
    subtotal = Decimal("0")
    for line in data.items:
        p = products[line.product_id]
        unit = money(p.price * SIZE_MULTIPLIER[line.size])
        total = money(unit * line.quantity)
        subtotal += total
        order.items.append(
            OrderItem(
                product_id=p.id, product_name=p.name, emoji=p.emoji, size=line.size,
                quantity=line.quantity, unit_price=unit, total_price=total,
            )
        )

    discount = Decimal("0")
    if data.promo_code:
        code = data.promo_code.strip().upper()
        promo = db.get(Promo, code)
        if not promo or not promo.active:
            raise HTTPException(422, "Cupón inválido")
        discount = min(money(subtotal * Decimal(str(promo.rate))), promo.max_discount)
        order.promo_code = code

    order.subtotal = money(subtotal)
    order.shipping = money(settings.shipping_fee)
    order.discount = money(discount)
    order.total = money(max(Decimal("0"), subtotal + order.shipping - discount))

    if data.payment_method in MANUAL_METHODS:
        order.status, order.payment_status = "Recibido", "Pendiente"
    elif data.payment_method == "Tarjeta":
        order.status, order.payment_status = "Preparando", "Verificado"
    else:  # Efectivo
        order.status, order.payment_status = "Preparando", "Contra entrega"
    return order


def award_points(order: Order, user: User) -> None:
    if order.status == "Entregado" and not order.points_awarded:
        user.miauditos += int(order.total)
        order.points_awarded = True


def serialize(order: Order) -> OrderOut:
    return OrderOut.model_validate(order).model_copy(update={"has_proof": bool(order.proof_path)})


def serialize_admin(order: Order) -> AdminOrderOut:
    base = serialize(order).model_dump()
    return AdminOrderOut(
        **base, customer_name=order.user.name, customer_email=order.user.email, customer_phone=order.user.phone
    )
