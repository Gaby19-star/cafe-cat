import { NavigateHandler } from '../../types';
import React, { useEffect, useRef } from 'react';
import { useShop } from '../../context/ShopContext';

interface ProcessingScreenProps {
  onNavigate?: NavigateHandler;
  autoForward?: boolean;
}

export const ProcessingScreen: React.FC<ProcessingScreenProps> = ({
  onNavigate,
  autoForward = false,
}) => {
  const { paymentProof, navigateTo } = useShop();
  const nav = onNavigate || navigateTo;

  // nav puede cambiar de identidad en cada render: se guarda en una ref para no reiniciar el temporizador
  const navRef = useRef(nav);
  navRef.current = nav;

  useEffect(() => {
    if (!autoForward) return;
    const timer = setTimeout(() => navRef.current('confirmed'), 2400);
    return () => clearTimeout(timer);
  }, [autoForward]);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
        padding: '20px 24px',
        textAlign: 'center',
      }}
    >
      <div
        className="pulse-animation"
        style={{
          width: '94px',
          height: '94px',
          borderRadius: '50%',
          background: 'var(--espresso)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '42px',
          position: 'relative',
        }}
      >
        ☕
      </div>

      <div>
        <h2 style={{ fontSize: '19px', fontWeight: 600, marginBottom: '6px' }}>
          Procesando tu pago...
        </h2>
        <p
          style={{
            fontSize: '12.5px',
            color: 'var(--text-secondary)',
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          Estamos verificando tu comprobante.
          <br />
          Esto puede tardar unos segundos.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--latte)',
            animation: 'bounce-dot 1.2s ease-in-out infinite',
          }}
        />
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--latte)',
            animation: 'bounce-dot 1.2s ease-in-out infinite 0.2s',
          }}
        />
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--latte)',
            animation: 'bounce-dot 1.2s ease-in-out infinite 0.4s',
          }}
        />
      </div>

      <div
        style={{
          background: 'var(--white)',
          border: '1px solid #EFE6D8',
          borderRadius: '14px',
          padding: '10px 18px',
          fontSize: '12px',
          color: 'var(--text-secondary)',
          boxShadow: '0 2px 8px rgba(58,35,24,0.04)',
        }}
      >
        Referencia:{' '}
        <b style={{ color: 'var(--text-primary)' }}>
          {paymentProof.reference || '000123456789'}
        </b>
      </div>
    </div>
  );
};
