import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';

interface NewPasswordScreenProps {
  onNavigate?: NavigateHandler;
}

export const NewPasswordScreen: React.FC<NewPasswordScreenProps> = ({ onNavigate }) => {
  const { resetPassword, navigateTo, showToast } = useShop();
  const [password, setPassword] = useState('MiauCafe2026');
  const [confirmPassword, setConfirmPassword] = useState('MiauCafe2026');
  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);

  const nav = onNavigate || navigateTo;

  // Simple strength calculation
  const getStrengthLevel = () => {
    if (!password) return 0;
    let score = 1;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 10) score++;
    return score;
  };

  const strength = getStrengthLevel();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Las contraseñas no coinciden');
      return;
    }
    if (await resetPassword(password)) nav('login');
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
          onClick={() => nav('verify-otp')}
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
        🔑
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Crea una nueva contraseña</h2>
        <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
          Debe ser diferente a las anteriores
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
          Nueva contraseña
        </label>
        <div style={{ position: 'relative', marginBottom: '14px' }}>
          <input
            type={showPass1 ? 'text' : 'password'}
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
            onClick={() => setShowPass1(!showPass1)}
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
            {showPass1 ? '🙈' : '👁'}
          </span>
        </div>

        {/* Strength indicators */}
        <div style={{ display: 'flex', gap: '6px', margin: '-4px 0 8px' }}>
          <div
            style={{
              flex: 1,
              height: '5px',
              borderRadius: '99px',
              background: strength >= 1 ? 'var(--success)' : '#EFE6D8',
              transition: 'background 0.2s ease',
            }}
          ></div>
          <div
            style={{
              flex: 1,
              height: '5px',
              borderRadius: '99px',
              background: strength >= 2 ? 'var(--success)' : '#EFE6D8',
              transition: 'background 0.2s ease',
            }}
          ></div>
          <div
            style={{
              flex: 1,
              height: '5px',
              borderRadius: '99px',
              background: strength >= 3 ? 'var(--success)' : '#EFE6D8',
              transition: 'background 0.2s ease',
            }}
          ></div>
          <div
            style={{
              flex: 1,
              height: '5px',
              borderRadius: '99px',
              background: strength >= 4 ? 'var(--success)' : '#EFE6D8',
              transition: 'background 0.2s ease',
            }}
          ></div>
        </div>
        <p
          style={{
            fontSize: '11px',
            color: strength >= 3 ? 'var(--success)' : 'var(--text-secondary)',
            margin: '0 0 16px',
            fontWeight: 500,
          }}
        >
          {strength >= 3 ? 'Segura · incluye mayúsculas y números' : 'Mínimo 8 caracteres'}
        </p>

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
          Confirmar contraseña
        </label>
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <input
            type={showPass2 ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repite tu contraseña"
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
            onClick={() => setShowPass2(!showPass2)}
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
            {showPass2 ? '🙈' : '👁'}
          </span>
        </div>

        <button type="submit" className="btn-primary">
          Guardar contraseña
        </button>
      </form>
    </div>
  );
};
