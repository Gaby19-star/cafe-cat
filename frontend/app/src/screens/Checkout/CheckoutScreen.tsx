import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useDelayed } from '../../hooks/useDelayed';
import { useShop } from '../../context/ShopContext';

interface CheckoutScreenProps {
  onNavigate?: NavigateHandler;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ onNavigate }) => {
  const {
    total,
    cartCount,
    subtotal,
    discount,
    shipping,
    selectedAddress,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    createOrder,
    submitPaymentProof,
    clearCart,
    navigateTo,
  } = useShop();

  const nav = onNavigate || navigateTo;
  const delayed = useDelayed();

  const [busy, setBusy] = useState(false);

  const handleConfirmOrder = async () => {
    if (busy) return;
    setBusy(true);
    const order = await createOrder();
    if (!order) {
      setBusy(false);
      return;
    }
    if (selectedPaymentMethod === 'Pago móvil' || selectedPaymentMethod === 'Transferencia' || selectedPaymentMethod === 'Zelle') {
      nav('payment-proof');
    } else {
      // Tarjeta/efectivo: directo a procesando (ProcessingScreen avanza sola en modo app)
      await submitPaymentProof();
      nav('processing');
      if (onNavigate) {
        delayed(() => nav('confirmed'), 2000);
      } else {
        clearCart();
      }
    }
    setBusy(false);
  };

  const paymentOptions: Array<{
    id: 'Tarjeta' | 'Efectivo' | 'Pago móvil';
    title: string;
    icon: string;
  }> = [
    { id: 'Tarjeta', title: 'Tarjeta ·· 4521', icon: '💳' },
    { id: 'Efectivo', title: 'Efectivo al recibir', icon: '💵' },
    { id: 'Pago móvil', title: 'Pago móvil / Transferencia', icon: '📱' },
  ];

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
          onClick={() => nav('cart')}
          className="btn-icon"
        >
          ←
        </button>
        <h2 style={{ fontSize: '17px', fontWeight: 600 }}>Confirmar pedido</h2>
        <span style={{ width: '38px' }}></span>
      </div>

      {/* Address Card */}
      <div
        style={{
          fontFamily: 'Poppins',
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: '6px',
        }}
      >
        Dirección de entrega
      </div>
      <div
        className="card"
        style={{
          padding: '14px 16px',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
          marginBottom: '14px',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'var(--espresso)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '17px',
            flex: '0 0 36px',
          }}
        >
          📍
        </div>
        <div style={{ flex: 1 }}>
          <h4 style={{ fontFamily: 'Fredoka', fontSize: '13.5px', margin: '0 0 3px' }}>
            {selectedAddress.title}
          </h4>
          <p
            style={{
              margin: 0,
              fontSize: '11.5px',
              color: 'var(--text-secondary)',
              lineHeight: 1.4,
            }}
          >
            {selectedAddress.details}
          </p>
        </div>
        <span
          style={{
            marginLeft: 'auto',
            fontSize: '11px',
            color: 'var(--coffee)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Cambiar
        </span>
      </div>

      {/* Payment Options */}
      <div
        style={{
          fontFamily: 'Poppins',
          fontSize: '11px',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: '6px',
        }}
      >
        Método de pago
      </div>

      {paymentOptions.map((opt) => {
        const isActive = selectedPaymentMethod === opt.id;
        return (
          <div
            key={opt.id}
            onClick={() => setSelectedPaymentMethod(opt.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 14px',
              marginBottom: '8px',
              border: isActive ? '1.5px solid var(--espresso)' : '1.5px solid #EFE6D8',
              borderRadius: '16px',
              cursor: 'pointer',
              background: isActive ? '#FBF3E9' : 'var(--white)',
              transition: 'all 0.15s ease',
            }}
          >
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: isActive ? '2px solid var(--espresso)' : '2px solid var(--latte)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flex: '0 0 18px',
              }}
            >
              {isActive && (
                <div
                  style={{
                    width: '9px',
                    height: '9px',
                    background: 'var(--espresso)',
                    borderRadius: '50%',
                  }}
                />
              )}
            </div>

            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: 'var(--latte)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
              }}
            >
              {opt.icon}
            </div>

            <h4 style={{ fontFamily: 'Fredoka', fontSize: '13px', margin: 0 }}>{opt.title}</h4>
          </div>
        );
      })}

      {/* ETA Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: '#EEF4EC',
          color: 'var(--success)',
          borderRadius: '14px',
          padding: '10px 14px',
          fontSize: '12px',
          fontWeight: 500,
          margin: '12px 0 14px',
        }}
      >
        <span>⏱</span>
        <span>Listo en aprox. 15–20 min</span>
      </div>

      {/* Summary Box */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: '14px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginBottom: '6px',
          }}
        >
          <span>{cartCount} productos</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginBottom: '6px',
          }}
        >
          <span>Envío + descuento</span>
          <span>{discount > shipping ? `−$${(discount - shipping).toFixed(2)}` : `+$${(shipping - discount).toFixed(2)}`}</span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: 'var(--text-primary)',
            fontFamily: 'Fredoka',
            fontWeight: 700,
            fontSize: '16px',
            paddingTop: '8px',
            borderTop: '1px dashed #E2D6C4',
          }}
        >
          <span>Total a pagar</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleConfirmOrder}
        disabled={busy || cartCount === 0}
        className="btn-primary"
        style={{ marginTop: 'auto', marginBottom: '6px' }}
      >
        {busy ? 'Enviando pedido…' : `Confirmar pedido — $${total.toFixed(2)}`}
      </button>
    </div>
  );
};
