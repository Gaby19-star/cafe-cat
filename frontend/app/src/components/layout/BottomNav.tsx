import React from 'react';
import { useShop } from '../../context/ShopContext';

interface BottomNavProps {
  activeTab?: 'home' | 'menu' | 'order' | 'profile';
  onTabChange?: (tab: 'home' | 'menu' | 'order' | 'profile') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab = 'home', onTabChange }) => {
  const { navigateTo, cartCount, activeOrder } = useShop();

  const handleTabClick = (tab: 'home' | 'menu' | 'order' | 'profile') => {
    if (onTabChange) {
      onTabChange(tab);
    }
    if (tab === 'home') navigateTo('home');
    else if (tab === 'menu') navigateTo('home');
    else if (tab === 'order') {
      if (activeOrder) navigateTo('confirmed');
      else navigateTo('cart');
    } else if (tab === 'profile') {
      navigateTo('login');
    }
  };

  return (
    <div className="bottom-nav">
      <button
        onClick={() => handleTabClick('home')}
        className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
      >
        <span className="text-base">🏠</span>
        <span>Inicio</span>
      </button>

      <button
        onClick={() => handleTabClick('menu')}
        className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`}
      >
        <span className="text-base">📋</span>
        <span>Menú</span>
      </button>

      <button
        onClick={() => handleTabClick('order')}
        className={`nav-item ${activeTab === 'order' ? 'active' : ''}`}
        style={{ position: 'relative' }}
      >
        <span className="text-base">🧾</span>
        <span>Pedido</span>
        {cartCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '0px',
              right: '8px',
              background: 'var(--espresso)',
              color: 'var(--cream-light)',
              fontSize: '9px',
              fontWeight: 700,
              width: '15px',
              height: '15px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid white',
            }}
          >
            {cartCount}
          </span>
        )}
      </button>

      <button
        onClick={() => handleTabClick('profile')}
        className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
      >
        <span className="text-base">👤</span>
        <span>Perfil</span>
      </button>
    </div>
  );
};
