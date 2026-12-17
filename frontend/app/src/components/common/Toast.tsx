import React from 'react';
import { useShop } from '../../context/ShopContext';

export const Toast: React.FC = () => {
  const { toast } = useShop();

  if (!toast) return null;

  return (
    <div
      className="pop-animation"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--espresso)',
        color: 'var(--cream-light)',
        padding: '12px 22px',
        borderRadius: 'var(--radius-full)',
        fontFamily: 'Poppins',
        fontSize: '13px',
        fontWeight: 500,
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        maxWidth: '90vw',
        textAlign: 'center',
        border: '1px solid rgba(255,255,255,0.15)',
      }}
    >
      <span>{toast}</span>
    </div>
  );
};
