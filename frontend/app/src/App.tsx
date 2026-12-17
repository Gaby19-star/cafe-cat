import React from 'react';
import { useShop } from './context/ShopContext';
import { ShowcaseBoard } from './components/showcase/ShowcaseBoard';
import { PhoneFrame } from './components/layout/PhoneFrame';
import { BottomNav } from './components/layout/BottomNav';
import { Toast } from './components/common/Toast';
import { SCREENS, getScreen } from './config/screens';
import { ScreenId } from './types';

export const App: React.FC = () => {
  const { currentScreen, viewMode, setViewMode, navigateTo, cartCount } = useShop();

  const screen = getScreen(currentScreen);

  return (
    <div style={{ minHeight: '100vh', padding: '24px 16px 40px' }}>
      {/* Top Controls Bar */}
      <header
        style={{
          maxWidth: '1200px',
          margin: '0 auto 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          background: 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(12px)',
          padding: '12px 20px',
          borderRadius: 'var(--radius-full)',
          boxShadow: '0 4px 20px rgba(58, 35, 24, 0.06)',
          border: '1px solid rgba(255, 255, 255, 0.8)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--espresso)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              boxShadow: '0 2px 8px rgba(58, 35, 24, 0.2)',
            }}
          >
            🐱
          </div>
          <div>
            <h1
              style={{
                fontFamily: 'Fredoka',
                fontSize: '17px',
                fontWeight: 700,
                color: 'var(--espresso)',
                margin: 0,
                lineHeight: 1.1,
              }}
            >
              Coffee Cat
            </h1>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              App interactiva & Diseños
            </span>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--cream)',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid #E5D7C4',
          }}
        >
          <button
            onClick={() => setViewMode('interactive')}
            style={{
              border: 'none',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: viewMode === 'interactive' ? 'var(--espresso)' : 'transparent',
              color: viewMode === 'interactive' ? 'var(--cream-light)' : 'var(--coffee)',
              fontFamily: 'Fredoka',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            📱 Modo App Móvil
          </button>
          <button
            onClick={() => setViewMode('showcase')}
            style={{
              border: 'none',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: viewMode === 'showcase' ? 'var(--espresso)' : 'transparent',
              color: viewMode === 'showcase' ? 'var(--cream-light)' : 'var(--coffee)',
              fontFamily: 'Fredoka',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            🖼️ Tablero Showcase ({SCREENS.length} pantallas)
          </button>
        </div>

        {/* Quick Screen Selector in Interactive Mode */}
        {viewMode === 'interactive' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Ir a:
            </span>
            <select
              value={currentScreen}
              onChange={(e) => navigateTo(e.target.value as ScreenId)}
              style={{
                background: 'var(--white)',
                border: '1px solid #EAE0D2',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                fontFamily: 'Poppins',
                fontSize: '12px',
                color: 'var(--text-primary)',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {SCREENS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.num} · {s.name}
                  {s.id === 'cart' ? ` (${cartCount})` : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        {viewMode === 'interactive' ? (
          <div className="slide-up-animation">
            <PhoneFrame
              label={`${screen.num} · ${screen.label}`}
              customBottom={screen.bottomNav ? <BottomNav activeTab="home" /> : undefined}
            >
              {screen.render(undefined, true)}
            </PhoneFrame>
          </div>
        ) : (
          <ShowcaseBoard />
        )}
      </main>

      {/* Global Toast Alert */}
      <Toast />
    </div>
  );
};
