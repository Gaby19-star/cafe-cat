import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';

interface RegisterScreenProps {
  onNavigate?: NavigateHandler;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onNavigate }) => {
  const { register, navigateTo, showToast, apiEnabled } = useShop();
  const [name, setName] = useState('Genesis García');
  const [email, setEmail] = useState('genesis@correo.com');
  const [phone, setPhone] = useState('+58 412 000 0000');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);

  const nav = onNavigate || navigateTo;

  const [busy, setBusy] = useState(false);

  const socialRegister = async (n: string, mail: string, ph: string) => {
    if (apiEnabled) {
      showToast('Registro social: próximamente 🐾');
      return;
    }
    if (await register(n, mail, ph, '')) nav('home');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      showToast('Debes aceptar los términos y privacidad.');
      return;
    }
    setBusy(true);
    const ok = await register(name, email, phone, password);
    setBusy(false);
    if (ok) nav('home');
  };

  return (
    <div style={{ paddingTop: '4px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '6px 0 10px',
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

      <div style={{ textAlign: 'center', marginBottom: '22px' }}>
        <h2 style={{ fontSize: '21px', fontWeight: 600 }}>Crea tu cuenta</h2>
        <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
          Únete y acumula miauditos en cada pedido 🐾
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <label
          style={{
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 6px',
            display: 'block',
          }}
        >
          Nombre completo
        </label>
        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Genesis García"
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '13px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <label
          style={{
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 6px',
            display: 'block',
          }}
        >
          Correo electrónico
        </label>
        <div style={{ position: 'relative', marginBottom: '14px' }}>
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
              padding: '13px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <label
          style={{
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 6px',
            display: 'block',
          }}
        >
          Teléfono
        </label>
        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+58 412 000 0000"
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '13px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <label
          style={{
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 6px',
            display: 'block',
          }}
        >
          Contraseña
        </label>
        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '13px 44px 13px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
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
          onClick={() => setAcceptTerms(!acceptTerms)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            fontSize: '11.5px',
            color: 'var(--text-secondary)',
            marginBottom: '18px',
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
              background: acceptTerms ? 'var(--espresso)' : 'var(--white)',
              borderColor: acceptTerms ? 'var(--espresso)' : 'var(--latte)',
              color: acceptTerms ? 'var(--cream-light)' : 'transparent',
            }}
          >
            ✓
          </div>
          <span>
            Acepto los <b style={{ color: 'var(--coffee)' }}>Términos</b> y{' '}
            <b style={{ color: 'var(--coffee)' }}>Privacidad</b>
          </span>
        </div>

        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          margin: '18px 0',
          color: 'var(--text-secondary)',
          fontSize: '11px',
        }}
      >
        <span style={{ flex: 1, height: '1px', background: '#E7DCC9' }}></span>
        o regístrate con
        <span style={{ flex: 1, height: '1px', background: '#E7DCC9' }}></span>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={() => socialRegister('Google User', 'google.user@correo.com', '+58 412 999 8888')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'var(--white)',
            border: '1.5px solid #EFE6D8',
            borderRadius: '14px',
            padding: '11px',
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          🔵 Google
        </button>
        <button
          type="button"
          onClick={() => socialRegister('Apple User', 'apple.user@correo.com', '+58 412 888 7777')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'var(--white)',
            border: '1.5px solid #EFE6D8',
            borderRadius: '14px',
            padding: '11px',
            fontFamily: 'Poppins',
            fontSize: '12px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          🍎 Apple
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
        ¿Ya tienes cuenta?{' '}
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
