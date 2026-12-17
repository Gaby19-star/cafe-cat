import { NavigateHandler } from '../../types';
import React, { useState, useRef, useEffect } from 'react';
import { useShop } from '../../context/ShopContext';

interface VerifyOtpScreenProps {
  onNavigate?: NavigateHandler;
}

export const VerifyOtpScreen: React.FC<VerifyOtpScreenProps> = ({ onNavigate }) => {
  const { recoveryEmail, requestPasswordReset, verifyOtp, navigateTo, showToast } = useShop();
  const [otp, setOtp] = useState<string[]>(['7', '2', '', '']);
  const [secondsLeft, setSecondsLeft] = useState<number>(48);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const nav = onNavigate || navigateTo;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleInputChange = (index: number, val: string) => {
    const cleanVal = val.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = cleanVal;
    setOtp(newOtp);

    if (cleanVal && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (await requestPasswordReset(recoveryEmail)) setSecondsLeft(60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 4) {
      showToast('Por favor completa el código de 4 dígitos');
      return;
    }
    if (!(await verifyOtp(code))) return;
    showToast('¡Código verificado con éxito! ✨');
    nav('new-password');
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
          onClick={() => nav('forgot-password')}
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
        ✉️
      </div>

      <div style={{ textAlign: 'center', marginBottom: '26px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Revisa tu correo</h2>
        <p
          style={{
            margin: '6px 0 0',
            fontSize: '12.5px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}
        >
          Enviamos un código de 4 dígitos a
          <br />
          <b style={{ color: 'var(--text-primary)' }}>{recoveryEmail}</b>
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'space-between',
            marginBottom: '22px',
          }}
        >
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              style={{
                width: '46px',
                height: '54px',
                borderRadius: '14px',
                border: digit ? '1.5px solid var(--espresso)' : '1.5px solid #EFE6D8',
                background: digit ? '#FBF3E9' : 'var(--white)',
                fontFamily: 'Fredoka',
                fontSize: '20px',
                fontWeight: 600,
                textAlign: 'center',
                color: 'var(--text-primary)',
                outline: 'none',
                transition: 'all 0.15s ease',
              }}
            />
          ))}
        </div>

        <div
          style={{
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            marginBottom: '26px',
          }}
        >
          ¿No llegó nada?{' '}
          {secondsLeft > 0 ? (
            <span>
              <b style={{ color: 'var(--coffee)' }}>Reenviar código</b> · 0:
              {secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
            </span>
          ) : (
            <b
              onClick={handleResend}
              style={{ color: 'var(--espresso)', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Reenviar ahora
            </b>
          )}
        </div>

        <button type="submit" className="btn-primary">
          Verificar código
        </button>
      </form>
    </div>
  );
};
