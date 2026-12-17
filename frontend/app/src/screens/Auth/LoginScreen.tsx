import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Steam } from '../../components/common/Steam';

interface LoginScreenProps {
  onNavigate?: NavigateHandler;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigate }) => {
  const { login, navigateTo, apiEnabled, showToast } = useShop();
  const [email, setEmail] = useState('genesis@correo.com');
  const [password, setPassword] = useState('123456789');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const nav = onNavigate || navigateTo;

  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await login(email, password);
    setBusy(false);
    if (ok) nav('home');
  };

  const socialLogin = async (mail: string) => {
    if (apiEnabled) {
      showToast('Inicio de sesión social: próximamente 🐾');
      return;
    }
    if (await login(mail, '')) nav('home');
  };

  return (
    <div style={{ paddingTop: '10px' }}>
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
          margin: '18px auto 14px',
          position: 'relative',
          boxShadow: '0 8px 20px rgba(58,35,24,0.18)',
        }}
      >
        ☕
        <Steam delay="0.4s" />
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '21px', fontWeight: 600 }}>Bienvenido de nuevo</h2>
        <p style={{ margin: '6px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
          Inicia sesión para pedir tu café favorito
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
        <div style={{ position: 'relative', marginBottom: '16px' }}>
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
              transition: 'border-color 0.15s ease',
            }}
          />
        </div>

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
          Contraseña
        </label>
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '14px 44px 14px 16px',
              fontFamily: 'Poppins',
              fontSize: '13.5px',
              color: 'var(--text-primary)',
              outline: 'none',
              transition: 'border-color 0.15s ease',
            }}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              cursor: 'pointer',
              fontSize: '15px',
              color: 'var(--text-secondary)',
              userSelect: 'none',
            }}
          >
            {showPassword ? '🙈' : '👁'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            margin: '2px 0 22px',
          }}
        >
          <div
            onClick={() => setRememberMe(!rememberMe)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              fontSize: '11.5px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: '17px',
                height: '17px',
                borderRadius: '5px',
                border: '1.5px solid var(--latte)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                background: rememberMe ? 'var(--espresso)' : 'var(--white)',
                borderColor: rememberMe ? 'var(--espresso)' : 'var(--latte)',
                color: rememberMe ? 'var(--cream-light)' : 'transparent',
              }}
            >
              ✓
            </div>
            Recordarme
          </div>
          <span
            onClick={() => nav('forgot-password')}
            style={{
              fontSize: '11.5px',
              color: 'var(--coffee)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ¿Olvidaste tu contraseña?
          </span>
        </div>

        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          margin: '20px 0',
          color: 'var(--text-secondary)',
          fontSize: '11px',
        }}
      >
        <span style={{ flex: 1, height: '1px', background: '#E7DCC9' }}></span>
        o continúa con
        <span style={{ flex: 1, height: '1px', background: '#E7DCC9' }}></span>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '22px' }}>
        <button
          type="button"
          onClick={() => socialLogin('google.user@correo.com')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'var(--white)',
            border: '1.5px solid #EFE6D8',
            borderRadius: '14px',
            padding: '12px',
            fontFamily: 'Poppins',
            fontSize: '12.5px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          🔵 Google
        </button>
        <button
          type="button"
          onClick={() => socialLogin('apple.user@correo.com')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'var(--white)',
            border: '1.5px solid #EFE6D8',
            borderRadius: '14px',
            padding: '12px',
            fontFamily: 'Poppins',
            fontSize: '12.5px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          🍎 Apple
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
        ¿No tienes cuenta?{' '}
        <b
          onClick={() => nav('register')}
          style={{ color: 'var(--espresso)', cursor: 'pointer', fontWeight: 600 }}
        >
          Regístrate
        </b>
      </p>
    </div>
  );
};
