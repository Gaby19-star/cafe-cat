import os
import tempfile

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/t.db"
os.environ["UPLOAD_DIR"] = tempfile.mkdtemp()

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def register(client, email="ana@correo.com"):
    r = client.post("/api/auth/register", json={"name": "Ana Gato", "email": email, "phone": "0412", "password": "clave12345"})
    assert r.status_code == 201, r.text
    return r.json()["access_token"]


def admin_token(client):
    r = client.post("/api/auth/login", json={"email": "admin@coffeecat.com", "password": "Admin1234!"})
    return r.json()["access_token"]


def test_web_and_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_catalog_and_config(client):
    assert len(client.get("/api/products").json()) == 8
    cfg = client.get("/api/config").json()
    assert cfg["shipping_fee"] == 1.5 and cfg["promos"][0]["code"] == "MIAU20"


def test_auth_rules(client):
    register(client)
    assert client.post("/api/auth/register", json={"name": "Ana", "email": "ANA@correo.com", "password": "clave12345"}).status_code == 409
    assert client.post("/api/auth/login", json={"email": "ana@correo.com", "password": "mala"}).status_code == 401
    assert client.get("/api/orders/me").status_code == 401


def test_password_reset(client):
    code = client.post("/api/auth/forgot", json={"email": "ana@correo.com"}).json()["dev_code"]
    assert client.post("/api/auth/verify-otp", json={"email": "ana@correo.com", "code": "0000" if code != "0000" else "1111"}).status_code == 400
    tok = client.post("/api/auth/verify-otp", json={"email": "ana@correo.com", "code": code}).json()["reset_token"]
    assert client.post("/api/auth/reset-password", json={"reset_token": tok, "new_password": "nueva12345"}).status_code == 200
    assert client.post("/api/auth/login", json={"email": "ana@correo.com", "password": "nueva12345"}).status_code == 200
    assert client.post("/api/auth/forgot", json={"email": "nadie@x.com"}).json()["dev_code"] is None


def test_order_flow_with_proof_and_admin(client):
    t = register(client, "luis@correo.com")
    body = {
        "items": [{"product_id": "latte-vainilla", "size": "M", "quantity": 1},
                  {"product_id": "cappuccino", "size": "S", "quantity": 2},
                  {"product_id": "galleta-avena", "size": "M", "quantity": 1}],
        "address_title": "Casa", "address_details": "Av. Principal 3B", "payment_method": "Pago móvil", "promo_code": "miau20",
    }
    r = client.post("/api/orders", json=body, headers=auth(t))
    assert r.status_code == 201, r.text
    o = r.json()
    # 3.50 + 2*2.88 + 2.30 = 11.56 ; 20% = 2.31 ; envío 1.50
    assert o["subtotal"] == "11.56" and o["discount"] == "2.31" and o["total"] == "10.75"
    assert o["status"] == "Recibido" and o["payment_status"] == "Pendiente"

    bad = client.post(f"/api/orders/{o['id']}/proof", data={"reference": "123456", "bank": "Banesco"}, files={"file": ("x.exe", b"MZ", "application/x-msdownload")}, headers=auth(t))
    assert bad.status_code == 415
    ok = client.post(f"/api/orders/{o['id']}/proof", data={"reference": "000123456", "bank": "Banesco", "phone": "0412"}, files={"file": ("p.png", b"\x89PNG", "image/png")}, headers=auth(t))
    assert ok.status_code == 200 and ok.json()["payment_status"] == "En revisión" and ok.json()["has_proof"]

    other = register(client, "otro@correo.com")
    assert client.get(f"/api/orders/{o['id']}", headers=auth(other)).status_code == 404
    assert client.get("/api/admin/stats", headers=auth(t)).status_code == 403

    a = admin_token(client)
    assert client.get(f"/api/admin/orders/{o['id']}/proof", headers=auth(a)).status_code == 200
    v = client.patch(f"/api/admin/orders/{o['id']}", json={"payment_status": "Verificado"}, headers=auth(a)).json()
    assert v["status"] == "Preparando" and v["customer_email"] == "luis@correo.com"
    client.patch(f"/api/admin/orders/{o['id']}", json={"status": "Entregado"}, headers=auth(a))
    client.patch(f"/api/admin/orders/{o['id']}", json={"status": "Entregado"}, headers=auth(a))  # idempotente
    assert client.get("/api/auth/me", headers=auth(t)).json()["miauditos"] == 50 + 10
    assert client.get("/api/admin/stats", headers=auth(a)).json()["revenue"] == 10.75


def test_card_and_invalid_promo(client):
    t = register(client, "card@correo.com")
    base = {"items": [{"product_id": "cold-brew", "size": "L", "quantity": 1}], "address_title": "Casa", "address_details": "Calle 1", "payment_method": "Tarjeta"}
    o = client.post("/api/orders", json=base, headers=auth(t)).json()
    assert o["status"] == "Preparando" and o["payment_status"] == "Verificado" and o["subtotal"] == "5.00"
    assert client.post("/api/orders", json={**base, "promo_code": "FALSO"}, headers=auth(t)).status_code == 422
    assert client.post("/api/orders", json={**base, "items": [{"product_id": "nope", "quantity": 1}]}, headers=auth(t)).status_code == 422


def test_admin_product_crud(client):
    a = admin_token(client)
    r = client.post("/api/admin/products", json={"name": "Té Matcha", "category": "Caliente", "price": "3.90", "emoji": "🍵"}, headers=auth(a))
    assert r.status_code == 201
    pid = r.json()["id"]
    client.put(f"/api/admin/products/{pid}", json={"active": False}, headers=auth(a))
    assert pid not in [p["id"] for p in client.get("/api/products").json()]
