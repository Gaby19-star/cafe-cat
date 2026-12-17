from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

Size = Literal["S", "M", "L"]
PaymentMethod = Literal["Pago móvil", "Transferencia", "Zelle", "Tarjeta", "Efectivo"]
OrderStatus = Literal["Recibido", "Preparando", "En camino", "Entregado", "Cancelado"]
PaymentStatus = Literal["Pendiente", "En revisión", "Verificado", "Rechazado", "Contra entrega"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- auth
class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(ORM):
    id: int
    name: str
    email: str
    phone: str
    avatar: str
    miauditos: int
    role: str


class TokenOut(BaseModel):
    access_token: str
    user: UserOut


class ForgotIn(BaseModel):
    email: EmailStr


class ForgotOut(BaseModel):
    ok: bool = True
    dev_code: str | None = None  # solo con DEBUG=true


class VerifyOtpIn(BaseModel):
    email: EmailStr
    code: str = Field(min_length=4, max_length=4)


class ResetIn(BaseModel):
    reset_token: str
    new_password: str = Field(min_length=8, max_length=128)


# ---- catalog
class ProductBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    category: Literal["Caliente", "Frío", "Postres", "Combos"]
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    description: str = ""
    emoji: str = "☕"
    steam: bool = False
    popular: bool = False
    ingredients: list[str] = []
    active: bool = True


class ProductCreate(ProductBase):
    id: str | None = Field(default=None, pattern=r"^[a-z0-9-]{2,80}$")


class ProductUpdate(BaseModel):
    name: str | None = None
    category: Literal["Caliente", "Frío", "Postres", "Combos"] | None = None
    price: Decimal | None = Field(default=None, gt=0)
    description: str | None = None
    emoji: str | None = None
    steam: bool | None = None
    popular: bool | None = None
    ingredients: list[str] | None = None
    active: bool | None = None


class ProductOut(ORM, ProductBase):
    id: str
    rating: float
    reviews_count: int


class PromoIn(BaseModel):
    code: str = Field(min_length=3, max_length=40)
    rate: float = Field(gt=0, le=1)
    max_discount: Decimal = Field(ge=0)
    active: bool = True


class PromoOut(ORM, PromoIn):
    pass


class ConfigOut(BaseModel):
    shipping_fee: float
    estimated_minutes: int
    promos: list[PromoOut]


# ---- orders
class CartLine(BaseModel):
    product_id: str
    size: Size = "M"
    quantity: int = Field(ge=1, le=20)


class OrderIn(BaseModel):
    items: list[CartLine] = Field(min_length=1, max_length=50)
    address_title: str = Field(min_length=1, max_length=80)
    address_details: str = Field(min_length=3, max_length=255)
    payment_method: PaymentMethod
    promo_code: str | None = None


class OrderItemOut(ORM):
    product_id: str
    product_name: str
    emoji: str
    size: str
    quantity: int
    unit_price: Decimal
    total_price: Decimal


class OrderOut(ORM):
    id: int
    number: str
    subtotal: Decimal
    shipping: Decimal
    discount: Decimal
    total: Decimal
    promo_code: str | None
    address_title: str
    address_details: str
    payment_method: str
    status: str
    payment_status: str
    reference: str | None
    sender_phone: str | None
    bank: str | None
    has_proof: bool = False
    estimated_minutes: int
    created_at: datetime
    items: list[OrderItemOut]


class AdminOrderOut(OrderOut):
    customer_name: str
    customer_email: str
    customer_phone: str


class AdminOrderPatch(BaseModel):
    status: OrderStatus | None = None
    payment_status: PaymentStatus | None = None
