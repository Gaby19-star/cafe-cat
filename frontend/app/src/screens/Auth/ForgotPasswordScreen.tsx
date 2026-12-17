import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';

interface ForgotPasswordScreenProps {
  onNavigate?: NavigateHandler;
}

export const ForgotPasswordScreen: React.FC<ForgotPasswordScreenProps> = ({ onNavigate }) => {
  const { recoveryEmail, requestPasswordReset, navigateTo } = useShop();
  const [email, setEmail] = useState(recoveryEmail);

  const nav = onNavigate || navigateTo;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await requestPasswordReset(email)) nav('verify-otp');
  };

  return (
    <div style={{ paddingTop: '4px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '6px 0 14px',
        }}
      >
        <button
          type="button"
          onClick={() => nav('login')}
          className="btn-icon"
        >
          ←
        </button>
        <span style={{ width: '38px' }}></span>
      </div>

      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'var(--espresso)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '34px',
          margin: '12px auto 16px',
          boxShadow: '0 8px 20px rgba(58,35,24,0.18)',
        }}
      >
        🔒
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600 }}>¿Olvidaste tu contraseña?</h2>
        <p
          style={{
            margin: '8px 0 0',
            fontSize: '12.5px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}
        >
          Tranquilo, le pasa hasta a los gatos.
          <br />
          Ingresa tu correo y te enviamos un código.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <label
          style={{
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 8px',
            display: 'block',
          }}
        >
          Correo electrónico
        </label>
        <div style={{ position: 'relative', marginBottom: '22px' }}>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '14px 16px',
              fontFamily: 'Poppins',
              fontSize: '13.5px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <button type="submit" className="btn-primary">
          Enviar código
        </button>
      </form>

      <p
        style={{
          textAlign: 'center',
          fontSize: '12.5px',
          color: 'var(--text-secondary)',
          marginTop: '22px',
        }}
      >
        ¿Recordaste tu contraseña?{' '}
        <b
          onClick={() => nav('login')}
          style={{ color: 'var(--espresso)', cursor: 'pointer', fontWeight: 600 }}
        >
          Inicia sesión
        </b>
      </p>
    </div>
  );
};
