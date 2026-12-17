import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Steam } from '../../components/common/Steam';
import { NavigateHandler } from '../../types';

interface OnboardingScreenProps {
  onNavigate?: NavigateHandler;
}

const SLIDES = [
  { emoji: '☕', title: 'Tu cafetería favorita', text: 'Cafés de especialidad, postres horneados cada día y mucho cariño gatuno.' },
  { emoji: '🐾', title: 'Pide en segundos', text: 'Elige tu bebida, ajusta el tamaño y recíbela donde estés. Paga con pago móvil, Zelle o tarjeta.' },
  { emoji: '🎁', title: 'Gana miauditos', text: 'Cada pedido suma miauditos. Usa el cupón MIAU20 en tu primera compra.' },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onNavigate }) => {
  const { navigateTo } = useShop();
  const [index, setIndex] = useState(0);
  const nav = onNavigate || navigateTo;
  const last = index === SLIDES.length - 1;
  const slide = SLIDES[index];

  const next = () => (last ? nav('login') : setIndex((i) => i + 1));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', padding: '10px 4px 18px' }}>
      <div style={{ textAlign: 'right', minHeight: '24px' }}>
        {!last && (
          <button
            onClick={() => nav('login')}
            style={{ border: 'none', background: 'none', color: 'var(--text-secondary)', fontFamily: 'Poppins', fontSize: '12.5px', cursor: 'pointer' }}
          >
            Saltar
          </button>
        )}
      </div>

      <div key={index} className="slide-up-animation" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: '18px' }}>
        <div
          style={{
            width: '132px', height: '132px', borderRadius: '50%', background: 'var(--espresso)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '60px',
            position: 'relative', boxShadow: 'var(--shadow-lg)',
          }}
        >
          {slide.emoji}
          {index === 0 && <Steam delay="0.3s" />}
        </div>
        <h2 style={{ fontSize: '23px', fontWeight: 600, margin: 0 }}>{slide.title}</h2>
        <p style={{ margin: 0, maxWidth: '240px', fontSize: '13px', lineHeight: 1.6, color: 'var(--text-secondary)' }}>{slide.text}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '7px', margin: '18px 0' }} role="tablist" aria-label="Progreso">
        {SLIDES.map((_, i) => (
          <span
            key={i}
            role="tab"
            aria-selected={i === index}
            style={{ width: i === index ? '22px' : '8px', height: '8px', borderRadius: '99px', background: i === index ? 'var(--espresso)' : 'var(--latte-light)', transition: 'all 0.25s ease' }}
          />
        ))}
      </div>

      <button
        onClick={next}
        style={{
          border: 'none', background: 'var(--espresso)', color: 'var(--cream-light)', borderRadius: 'var(--radius-full)',
          padding: '15px', fontFamily: 'Fredoka', fontSize: '15px', fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow)',
        }}
      >
        {last ? 'Empezar 🐾' : 'Siguiente'}
      </button>
    </div>
  );
};
