import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Steam } from '../../components/common/Steam';
import { Product } from '../../types';

interface HomeScreenProps {
  onNavigate?: (screen: any, data?: any) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { user, products, addToCart, setSelectedProduct, navigateTo, showToast } = useShop();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todo');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const nav = onNavigate || navigateTo;

  const categories = ['Todo', 'Caliente', 'Frío', 'Postres', 'Combos'];

  const filteredProducts = products.filter((p) => {
    const matchesCat = selectedCategory === 'Todo' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    nav('product-detail', { product });
  };

  const handleAddDirect = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addToCart(product, 'M', 1);
  };

  return (
    <div style={{ paddingBottom: '10px' }}>
      {/* Greeting Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '6px 0 16px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '19px', fontWeight: 600 }}>
            Hola, {user ? user.name.split(' ')[0] : 'Genesis'} 👋
          </h2>
          <p style={{ margin: '2px 0 0', color: 'var(--text-secondary)', fontSize: '12.5px' }}>
            ¿Qué se te antoja hoy?
          </p>
        </div>
        <div
          onClick={() => nav('login')}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: 'var(--latte)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            cursor: 'pointer',
            boxShadow: '0 4px 10px rgba(58,35,24,0.12)',
            transition: 'transform 0.15s ease',
          }}
        >
          {user?.avatar || '🐱'}
        </div>
      </div>

      {/* Search Input */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'var(--white)',
          borderRadius: 'var(--radius-full)',
          padding: '11px 16px',
          color: 'var(--text-secondary)',
          fontSize: '13px',
          border: '1px solid #EFE6D8',
          marginBottom: '14px',
          boxShadow: '0 2px 8px rgba(58,35,24,0.03)',
        }}
      >
        <span>🔍</span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar café, postres..."
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            width: '100%',
            fontFamily: 'Poppins',
            fontSize: '13px',
            color: 'var(--text-primary)',
          }}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              fontSize: '14px',
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Categories Chips */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          margin: '0 0 16px',
          paddingBottom: '4px',
        }}
      >
        {categories.map((cat) => (
          <div
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`chip ${selectedCategory === cat ? 'active' : ''}`}
          >
            {cat}
          </div>
        ))}
      </div>

      {/* Promo Banner */}
      <div
        style={{
          background: 'linear-gradient(120deg, var(--espresso), var(--coffee))',
          borderRadius: '20px',
          padding: '16px 18px',
          color: 'var(--cream-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(58,35,24,0.2)',
          cursor: 'pointer',
        }}
        onClick={() => showToast('¡Código MIAU20 copiado al portapapeles! 🐾')}
      >
        <div>
          <h4 style={{ fontFamily: 'Fredoka', fontSize: '15px', color: 'var(--cream-light)', margin: '0 0 3px' }}>
            -20% en tu primer pedido
          </h4>
          <p style={{ fontSize: '11.5px', margin: 0, color: 'var(--latte-light)' }}>
            Código <b style={{ color: '#FFE194' }}>MIAU20</b> · válido hoy
          </p>
        </div>
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            position: 'relative',
            flex: '0 0 44px',
          }}
        >
          ☕
          <Steam delay="0s" />
        </div>
      </div>

      {/* Section Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '12px',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 600 }}>
          {selectedCategory === 'Todo' ? 'Populares' : selectedCategory}
        </h3>
        <span
          onClick={() => setSelectedCategory('Todo')}
          style={{ fontSize: '12px', color: 'var(--coffee)', fontWeight: 600, cursor: 'pointer' }}
        >
          Ver todo ({filteredProducts.length})
        </span>
      </div>

      {/* Products Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
        }}
      >
        {filteredProducts.map((prod, index) => (
          <div
            key={prod.id}
            onClick={() => handleProductClick(prod)}
            className="card"
            style={{
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                height: '92px',
                borderRadius: '14px',
                background: 'var(--latte)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                position: 'relative',
                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.06)',
              }}
            >
              {prod.emoji}
              {prod.steam && <Steam delay={`${index * 0.3}s`} />}
            </div>

            <div
              style={{
                fontFamily: 'Fredoka',
                fontSize: '13px',
                fontWeight: 500,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {prod.name}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 'auto',
              }}
            >
              <span
                style={{
                  fontFamily: 'Fredoka',
                  fontWeight: 600,
                  fontSize: '14px',
                  color: 'var(--coffee)',
                }}
              >
                ${prod.price.toFixed(2)}
              </span>

              <button
                onClick={(e) => handleAddDirect(e, prod)}
                className="btn-icon"
                style={{
                  width: '28px',
                  height: '28px',
                  background: 'var(--espresso)',
                  color: 'var(--white)',
                  border: 'none',
                  fontSize: '16px',
                  lineHeight: '1',
                }}
                title="Agregar al carrito"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
