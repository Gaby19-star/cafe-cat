import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';

interface CartScreenProps {
  onNavigate?: NavigateHandler;
}

export const CartScreen: React.FC<CartScreenProps> = ({ onNavigate }) => {
  const {
    cart,
    updateQuantity,
    subtotal,
    shipping,
    discount,
    total,
    appliedPromo,
    applyPromoCode,
    navigateTo,
  } = useShop();

  const [inputCode, setInputCode] = useState(appliedPromo || 'MIAU20');
  const nav = onNavigate || navigateTo;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    applyPromoCode(inputCode);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '4px 0 14px',
        }}
      >
        <button
          type="button"
          onClick={() => nav('home')}
          className="btn-icon"
        >
          ←
        </button>
        <h2 style={{ fontSize: '17px', fontWeight: 600 }}>Tu carrito</h2>
        <span style={{ width: '38px' }}></span>
      </div>

      {/* Cart Items List */}
      <div style={{ flex: 1 }}>
        {cart.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 10px',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>🛒</div>
            <h3 style={{ fontSize: '16px', marginBottom: '6px' }}>Tu carrito está vacío</h3>
            <p style={{ fontSize: '12px', marginBottom: '18px' }}>
              Agrega algunos cafés o postres para continuar
            </p>
            <button
              onClick={() => nav('home')}
              className="btn-ghost"
              style={{ margin: '0 auto', display: 'block' }}
            >
              Explorar menú
            </button>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.id}
              className="card"
              style={{
                display: 'flex',
                gap: '12px',
                padding: '12px 14px',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '14px',
                  background: 'var(--latte)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  flex: '0 0 54px',
                }}
              >
                {item.product.emoji}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h4
                  style={{
                    fontFamily: 'Fredoka',
                    fontSize: '13.5px',
                    fontWeight: 500,
                    margin: '0 0 2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.product.name}
                </h4>
                <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {item.size ? `Tamaño ${item.size}` : 'Unidad'} · ${item.unitPrice.toFixed(2)}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, -1)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '1px solid #EAE0D2',
                    background: 'var(--white)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  −
                </button>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    fontFamily: 'Fredoka',
                    minWidth: '14px',
                    textAlign: 'center',
                  }}
                >
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, 1)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '1px solid #EAE0D2',
                    background: 'var(--white)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  +
                </button>
              </div>
            </div>
          ))
        )}

        {/* Promo Code Input */}
        {cart.length > 0 && (
          <>
            <form
              onSubmit={handleApplyPromo}
              style={{
                display: 'flex',
                gap: '10px',
                margin: '18px 0 16px',
              }}
            >
              <input
                type="text"
                placeholder="Código promocional"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                style={{
                  flex: 1,
                  borderRadius: 'var(--radius-full)',
                  border: '1.5px dashed var(--latte)',
                  padding: '11px 16px',
                  fontFamily: 'Poppins',
                  fontSize: '12.5px',
                  background: 'var(--white)',
                  outline: 'none',
                }}
              />
              <button type="submit" className="btn-ghost">
                Aplicar
              </button>
            </form>

            {/* Price Summary Card */}
            <div className="card" style={{ padding: '16px', marginBottom: '14px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                }}
              >
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                }}
              >
                <span>Envío</span>
                <span>${shipping.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: 'var(--success)',
                    marginBottom: '8px',
                    fontWeight: 500,
                  }}
                >
                  <span>Descuento (MIAU20)</span>
                  <span>−${discount.toFixed(2)}</span>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: 'var(--text-primary)',
                  fontFamily: 'Fredoka',
                  fontWeight: 700,
                  fontSize: '16px',
                  paddingTop: '10px',
                  borderTop: '1px dashed #E2D6C4',
                }}
              >
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => nav('checkout')}
              className="btn-primary"
              style={{ marginTop: 'auto', marginBottom: '6px' }}
            >
              Ir a pagar
            </button>
          </>
        )}
      </div>
    </div>
  );
};
