import { NavigateHandler } from '../../types';
import React, { useRef, useState } from 'react';
import { useDelayed } from '../../hooks/useDelayed';
import { useShop } from '../../context/ShopContext';

interface PaymentProofScreenProps {
  onNavigate?: NavigateHandler;
}

export const PaymentProofScreen: React.FC<PaymentProofScreenProps> = ({ onNavigate }) => {
  const {
    total,
    paymentProof,
    setPaymentProof,
    submitPaymentProof,
    clearCart,
    navigateTo,
    showToast,
    apiEnabled,
  } = useShop();

  const [selectedBank, setSelectedBank] = useState<string>(paymentProof.bank || 'Pago móvil');
  const [reference, setReference] = useState<string>(paymentProof.reference);
  const [phone, setPhone] = useState<string>(paymentProof.phone);
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<string | null>(paymentProof.image || null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const nav = onNavigate || navigateTo;

  const delayed = useDelayed();
  const banks = ['Pago móvil', 'Transferencia', 'Zelle'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      showToast('El archivo supera los 5 MB');
      return;
    }
    setFile(f);
    setUploadedFile(f.name);
    showToast('¡Comprobante adjuntado con éxito! 📎');
  };

  const handleUploadClick = () => {
    if (apiEnabled) {
      fileRef.current?.click();
      return;
    }
    if (!uploadedFile) {
      setUploadedFile('captura_pago_verificada.jpg');
      setPaymentProof((prev) => ({ ...prev, image: 'captura_pago_verificada.jpg' }));
      showToast('¡Comprobante adjuntado con éxito! 📎');
    } else {
      setUploadedFile(null);
      setPaymentProof((prev) => ({ ...prev, image: null }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reference.trim().length < 4) {
      showToast('Ingresa el número de referencia');
      return;
    }
    if (apiEnabled && !file) {
      showToast('Adjunta la captura del pago');
      return;
    }
    setIsSubmitting(true);
    setPaymentProof({
      bank: selectedBank,
      reference,
      phone,
      image: uploadedFile || 'captura_pago.jpg',
    });

    const proof = { bank: selectedBank, reference, phone, image: uploadedFile || 'captura_pago.jpg' };
    if (!(await submitPaymentProof(file, proof))) {
      setIsSubmitting(false);
      return;
    }
    nav('processing');
    if (onNavigate) {
      delayed(() => {
        nav('confirmed');
        setIsSubmitting(false);
      }, 2200);
    } else {
      clearCart();
      setIsSubmitting(false);
    }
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
          onClick={() => nav('checkout')}
          className="btn-icon"
        >
          ←
        </button>
        <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Registrar pago</h2>
        <span style={{ width: '38px' }}></span>
      </div>

      {/* Pay Summary Box */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--espresso)',
          color: 'var(--cream-light)',
          borderRadius: '18px',
          padding: '14px 18px',
          marginBottom: '16px',
          boxShadow: '0 6px 20px rgba(58,35,24,0.18)',
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: '11px', color: 'var(--latte-light)' }}>Total a pagar</p>
          <h3 style={{ fontSize: '20px', color: 'var(--cream-light)', margin: '2px 0 0' }}>
            ${total.toFixed(2)}
          </h3>
        </div>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--latte)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
          }}
        >
          💳
        </div>
      </div>

      {/* Bank/Method Selector */}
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
        Banco / método
      </div>
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '14px' }}>
        {banks.map((b) => (
          <div
            key={b}
            onClick={() => setSelectedBank(b)}
            className={`chip ${selectedBank === b ? 'active' : ''}`}
            style={{ padding: '7px 14px', fontSize: '12px' }}
          >
            {b}
          </div>
        ))}
      </div>

      {/* Upload Screenshot Box */}
      <div
        style={{
          fontFamily: 'Fredoka',
          fontSize: '13.5px',
          fontWeight: 600,
          marginBottom: '6px',
        }}
      >
        Captura del pago
      </div>
      <div
        onClick={handleUploadClick}
        style={{
          border: uploadedFile ? '2px solid var(--success)' : '2px dashed var(--latte)',
          borderRadius: '18px',
          background: uploadedFile ? '#F3F8F1' : 'var(--white)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '20px 14px',
          cursor: 'pointer',
          textAlign: 'center',
          marginBottom: '14px',
          transition: 'all 0.15s ease',
        }}
      >
        <div style={{ fontSize: '26px' }}>{uploadedFile ? '✅' : '📎'}</div>
        <h4 style={{ fontFamily: 'Fredoka', fontSize: '13px', margin: 0, color: 'var(--text-primary)' }}>
          {uploadedFile ? uploadedFile : 'Toca para subir tu captura'}
        </h4>
        <p style={{ fontSize: '11px', margin: 0, color: 'var(--text-secondary)' }}>
          {uploadedFile ? 'Listo para enviar · Toca para cambiar' : 'JPG o PNG · máx. 5MB'}
        </p>
      </div>

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={handleFileChange} />
      <form onSubmit={handleSubmit}>
        <div
          style={{
            fontFamily: 'Fredoka',
            fontSize: '13.5px',
            fontWeight: 600,
            marginBottom: '6px',
          }}
        >
          Número de referencia
        </div>
        <div style={{ position: 'relative', marginBottom: '12px' }}>
          <input
            type="text"
            required
            placeholder="Ej. 000123456789"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '12px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <div
          style={{
            fontFamily: 'Fredoka',
            fontSize: '13.5px',
            fontWeight: 600,
            marginBottom: '6px',
          }}
        >
          Titular / teléfono emisor
        </div>
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="0412-0000000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--white)',
              border: '1.5px solid #EFE6D8',
              borderRadius: '14px',
              padding: '12px 16px',
              fontFamily: 'Poppins',
              fontSize: '13px',
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? 'Enviando...' : 'Enviar comprobante'}
        </button>
      </form>
    </div>
  );
};
