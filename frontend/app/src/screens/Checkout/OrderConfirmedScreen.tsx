import { NavigateHandler } from '../../types';
import React, { useEffect } from 'react';
import { useShop } from '../../context/ShopContext';
import confetti from 'canvas-confetti';

interface OrderConfirmedScreenProps {
  onNavigate?: NavigateHandler;
}

export const OrderConfirmedScreen: React.FC<OrderConfirmedScreenProps> = ({ onNavigate }) => {
  const {
    activeOrder,
    updateOrderStatus,
    apiEnabled,
    navigateTo,
    showToast,
  } = useShop();

  const nav = onNavigate || navigateTo;

  useEffect(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#3A2318', '#C9A57B', '#4C7A4C', '#F5EEE3'],
      });
    } catch {
      // ignore in environments without canvas support
    }
  }, []);

  const steps: Array<{ key: 'Recibido' | 'Preparando' | 'En camino' | 'Entregado'; label: string; icon: string }> = [
    { key: 'Recibido', label: 'Recibido', icon: '✓' },
    { key: 'Preparando', label: 'Preparando', icon: '☕' },
    { key: 'En camino', label: 'En camino', icon: '🛵' },
    { key: 'Entregado', label: 'Entregado', icon: '🏠' },
  ];

  const currentStatus = activeOrder?.status || 'Preparando';
  const currentStepIndex = steps.findIndex((s) => s.key === currentStatus);

  const handleStepClick = (stepKey: 'Recibido' | 'Preparando' | 'En camino' | 'Entregado') => {
    if (apiEnabled) {
      showToast('La cafetería actualiza el estado de tu pedido 🐾');
      return;
    }
    updateOrderStatus(stepKey);
    showToast(`Estado del pedido actualizado a: ${stepKey} 🐾`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', paddingTop: '10px' }}>
      {activeOrder?.paymentStatus === 'En revisión' && (
        <div className="slide-up-animation" style={{ background: '#FCE8B2', borderRadius: '14px', padding: '10px 12px', fontSize: '12px', marginBottom: '10px', textAlign: 'center' }}>
          ⏳ Estamos verificando tu pago. Te avisaremos al confirmarlo.
        </div>
      )}
      {activeOrder?.paymentStatus === 'Rechazado' && (
        <div className="slide-up-animation" style={{ background: '#F4C7BC', borderRadius: '14px', padding: '10px 12px', fontSize: '12px', marginBottom: '10px', textAlign: 'center' }}>
          ❌ No pudimos verificar tu pago y el pedido fue cancelado. Intenta de nuevo.
        </div>
      )}
      {/* Success Badge */}
      <div
        className="pop-animation"
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '38px',
          color: '#FFFFFF',
          margin: '4px auto 14px',
          boxShadow: '0 8px 24px rgba(76,122,76,0.3)',
        }}
      >
        ✓
      </div>

      <h2 style={{ textAlign: 'center', fontSize: '20px', fontWeight: 600, margin: 0 }}>
        ¡Pago confirmado!
      </h2>
      <p
        style={{
          textAlign: 'center',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          margin: '4px 0 16px',
          lineHeight: 1.4,
        }}
      >
        Tu pedido ya está en preparación.
        <br />
        Gracias por elegir Coffee Cat 🐱
      </p>

      {/* Order Badge */}
      <div
        style={{
          textAlign: 'center',
          fontFamily: 'Fredoka',
          fontWeight: 600,
          fontSize: '13.5px',
          color: 'var(--coffee)',
          background: '#FBF3E9',
          borderRadius: 'var(--radius-full)',
          padding: '8px 16px',
          margin: '0 auto 20px',
          display: 'inline-block',
          width: 'fit-content',
        }}
      >
        Pedido #{activeOrder?.orderNumber || 'CC-4821'}
      </div>

      {/* Interactive Delivery Tracker */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          margin: '0 4px 22px',
          position: 'relative',
        }}
      >
        {/* Tracker line behind dots */}
        <div
          style={{
            position: 'absolute',
            top: '14px',
            left: '20px',
            right: '20px',
            height: '2px',
            background: '#E7DCC9',
            zIndex: 0,
          }}
        />

        {steps.map((step, idx) => {
          const isPast = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div
              key={step.key}
              onClick={() => handleStepClick(step.key)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '5px',
                flex: 1,
                position: 'relative',
                zIndex: 1,
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: isPast
                    ? 'var(--espresso)'
                    : isCurrent
                    ? 'var(--cream-light)'
                    : 'var(--white)',
                  border: isPast
                    ? '2px solid var(--espresso)'
                    : isCurrent
                    ? '2px solid var(--espresso)'
                    : '2px solid #E7DCC9',
                  color: isPast
                    ? '#FFFFFF'
                    : isCurrent
                    ? 'var(--espresso)'
                    : 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 600,
                  boxShadow: isCurrent ? '0 0 0 3px rgba(58,35,24,0.15)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                {step.icon}
              </div>
              <span
                style={{
                  fontSize: '9.5px',
                  color: isCurrent || isPast ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isCurrent || isPast ? 600 : 400,
                  textAlign: 'center',
                }}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Order Summary Item Breakdown */}
      <div className="card" style={{ padding: '14px', marginBottom: '16px' }}>
        {activeOrder?.items.map((it) => (
          <div
            key={it.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '12px',
              color: 'var(--text-secondary)',
              marginBottom: '6px',
            }}
          >
            <span>
              {it.product.name} {it.size ? `· ${it.size}` : ''} {it.quantity > 1 ? `×${it.quantity}` : ''}
            </span>
            <span>${it.totalPrice.toFixed(2)}</span>
          </div>
        ))}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: 'var(--text-primary)',
            fontFamily: 'Fredoka',
            fontWeight: 700,
            fontSize: '15px',
            paddingTop: '8px',
            marginTop: '4px',
            borderTop: '1px dashed #E2D6C4',
          }}
        >
          <span>Total pagado</span>
          <span>${activeOrder?.total.toFixed(2) || '13.70'}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => nav('home')}
        className="btn-primary"
        style={{ marginTop: 'auto', marginBottom: '6px' }}
      >
        Volver a la tienda
      </button>
    </div>
  );
};
