import React, { useCallback, useRef } from 'react';
import { PhoneFrame } from '../layout/PhoneFrame';
import { BottomNav } from '../layout/BottomNav';
import { SCREENS } from '../../config/screens';
import { NavigateHandler, ScreenId } from '../../types';

export const ShowcaseBoard: React.FC = () => {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollToScreen = useCallback((id: ScreenId) => {
    const index = SCREENS.findIndex((s) => s.id === id);
    const col = railRef.current?.querySelectorAll('.showcase-col')[index];
    col?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, []);

  const go: NavigateHandler = scrollToScreen;

  return (
    <div style={{ width: '100%', overflowX: 'hidden' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Fredoka', fontWeight: 700, fontSize: '28px', color: 'var(--espresso)', margin: '0 0 6px' }}>
          Coffee Cat — Flujo Completo
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: 0 }}>
          {SCREENS.map((s) => s.name).join(' · ')}
        </p>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '900px', margin: '16px auto 0', padding: '0 10px' }}>
          {SCREENS.map((s) => (
            <button key={s.id} onClick={() => scrollToScreen(s.id)} className="chip" style={{ padding: '5px 12px', fontSize: '11.5px' }}>
              {s.num} · {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="showcase-rail" ref={railRef} id="showcaseRail">
        {SCREENS.map((s) => (
          <PhoneFrame
            key={s.id}
            label={`${s.num} · ${s.label}`}
            customBottom={
              s.bottomNav ? (
                <BottomNav
                  activeTab="home"
                  onTabChange={(tab) => {
                    if (tab === 'order') go('cart');
                    else if (tab === 'profile') go('login');
                  }}
                />
              ) : undefined
            }
          >
            {s.render(go, false)}
          </PhoneFrame>
        ))}
      </div>
    </div>
  );
};
