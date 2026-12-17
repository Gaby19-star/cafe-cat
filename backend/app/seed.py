from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import settings
from .models import Product, Promo, User
from .security import hash_secret

P = lambda i, n, c, pr, r, rc, d, e, st, pop, ing: dict(  # noqa: E731
    id=i, name=n, category=c, price=Decimal(str(pr)), rating=r, reviews_count=rc, description=d, emoji=e,
    steam=st, popular=pop, ingredients=ing,
)

PRODUCTS = [
    P("latte-vainilla", "Latte Vainilla", "Caliente", 3.50, 4.8, 236, "Espresso suave con leche vaporizada y un toque de vainilla natural. Servido con arte latte de patita y un poquito de cariño gatuno.", "🥤", True, True, ["Espresso doble", "Leche vaporizada", "Extracto de vainilla de Madagascar", "Canela espolvoreada"]),
    P("cappuccino", "Cappuccino", "Caliente", 3.20, 4.9, 312, "Equilibrio perfecto de espresso tostado en casa, leche caliente y una densa capa de espuma cremosa con diseño felino.", "☕", True, True, ["Espresso puro", "Espuma sedosa", "Cacao puro"]),
    P("cold-brew", "Cold Brew Miau", "Frío", 4.00, 4.7, 180, "Café infusionado en frío durante 18 horas. Suave, refrescante, con notas achocolatadas y baja acidez.", "🧋", False, True, ["Infusión fría 18h", "Hielo cristalino", "Toque de caramelo"]),
    P("mocha-cat", "Mocha Supremo", "Caliente", 3.80, 4.8, 195, "Espresso con sirope de chocolate belga artesanal, leche sedosa y crema chantilly con virutas de chocolate oscuro.", "🍫", True, True, ["Espresso", "Chocolate belga", "Chantilly", "Cacao"]),
    P("iced-caramel-macchiato", "Iced Macchiato", "Frío", 4.20, 4.9, 215, "Leche fría con jarabe de vainilla, espresso vertido encima y un delicioso espiral de caramelo salado.", "🧊", False, False, ["Espresso shot", "Leche fresca", "Caramelo salado", "Vainilla"]),
    P("galleta-avena", "Galleta de Avena y Miel", "Postres", 2.30, 4.6, 142, "Galleta artesanal crujiente por fuera y suave por dentro, horneada diariamente con avena integral y miel pura.", "🍪", False, True, ["Avena integral", "Miel pura de abeja", "Nueces", "Canela"]),
    P("cheesecake-frutos", "Cheesecake Patitas", "Postres", 4.50, 4.9, 289, "Cremoso pastel de queso con base de galleta crocante y compota casera de frutos rojos del bosque.", "🍰", False, False, ["Queso crema", "Frutos rojos", "Base de mantequilla"]),
    P("combo-miau-desayuno", "Combo Despertar Miau", "Combos", 5.50, 5.0, 94, "Cappuccino mediano + Croissant recién horneado de mantequilla + 20 miauditos de regalo para tu cuenta.", "🥐", True, True, ["Cappuccino M", "Croissant de mantequilla", "Mermelada artesanal"]),
]


def seed(db: Session) -> None:
    if not db.scalar(select(User).where(User.role == "admin")):
        db.add(User(name="Administrador", email=settings.admin_email.lower(), role="admin",
                    password_hash=hash_secret(settings.admin_password), avatar="😺"))
    if not db.scalar(select(Product)):
        db.add_all(Product(**p) for p in PRODUCTS)
    if not db.get(Promo, "MIAU20"):
        db.add(Promo(code="MIAU20", rate=0.20, max_discount=Decimal("4.00")))
    db.commit()
