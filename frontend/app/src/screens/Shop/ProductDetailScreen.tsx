import { NavigateHandler } from '../../types';
import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { Steam } from '../../components/common/Steam';
import { Size } from '../../types';

interface ProductDetailScreenProps {
  onNavigate?: NavigateHandler;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ onNavigate }) => {
  const {
    selectedProduct,
    addToCart,
    favorites,
    toggleFavorite,
    navigateTo,
    goBack,
  } = useShop();

  const [selectedSize, setSelectedSize] = useState<Size>('M');
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const nav = onNavigate || navigateTo;
  const isFav = favorites.includes(selectedProduct.id);

  // Price calculations according to size
  const sizeMultiplier = selectedSize === 'S' ? 0.9 : selectedSize === 'L' ? 1.25 : 1.0;
  const unitPrice = selectedProduct.price * sizeMultiplier;
  const totalPrice = unitPrice * quantity;

  const handleAddToCart = () => {
    addToCart(selectedProduct, selectedSize, quantity);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1400);
  };

  return (
    <div style={{ paddingBottom: '16px' }}>
      {/* Top Header Actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          margin: '4px 0 10px',
        }}
      >
        <button
          type="button"
          onClick={() => (onNavigate ? nav('home') : goBack())}
          className="btn-icon"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => toggleFavorite(selectedProduct.id)}
          className="btn-icon"
          style={{ fontSize: '18px' }}
        >
          {isFav ? '❤️' : '🤍'}
        </button>
      </div>

      {/* Hero Image */}
      <div
        style={{
          height: '210px',
          borderRadius: '24px',
          background: 'radial-gradient(circle at 30% 20%, #E4C79C, var(--latte))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '64px',
          margin: '4px 0 16px',
          position: 'relative',
          boxShadow: '0 10px 25px rgba(58,35,24,0.12)',
        }}
      >
        {selectedProduct.emoji}
        {selectedProduct.steam && <Steam delay="0.2s" style={{ top: '14px' }} />}
      </div>

      {/* Title & Rating */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <h2 style={{ fontSize: '21px', fontWeight: 600 }}>{selectedProduct.name}</h2>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              marginTop: '4px',
            }}
          >
            <span>⭐ {selectedProduct.rating}</span>
            <span>·</span>
            <span>{selectedProduct.reviewsCount} reseñas</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p
        style={{
          fontSize: '12.5px',
          color: 'var(--text-secondary)',
          lineHeight: '1.6',
          margin: '12px 0 14px',
        }}
      >
        {selectedProduct.description}
      </p>

      {/* Size Selector */}
      <div
        style={{
          fontFamily: 'Fredoka',
          fontSize: '13.5px',
          fontWeight: 600,
          marginBottom: '8px',
        }}
      >
        Tamaño
      </div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        {(['S', 'M', 'L'] as Size[]).map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => setSelectedSize(size)}
            style={{
              flex: 1,
              textAlign: 'center',
              padding: '10px 0',
              borderRadius: '14px',
              background: selectedSize === size ? 'var(--espresso)' : 'var(--white)',
              color: selectedSize === size ? 'var(--cream-light)' : 'var(--text-secondary)',
              border: selectedSize === size ? '1.5px solid var(--espresso)' : '1.5px solid #EFE6D8',
              fontFamily: 'Fredoka',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: selectedSize === size ? '0 4px 10px rgba(58,35,24,0.18)' : 'none',
            }}
          >
            {size}
          </button>
        ))}
      </div>

      {/* Quantity Stepper */}
      <div
        style={{
          fontFamily: 'Fredoka',
          fontSize: '13.5px',
          fontWeight: 600,
          marginBottom: '8px',
        }}
      >
        Cantidad
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        <button
          type="button"
          onClick={() => quantity > 1 && setQuantity(quantity - 1)}
          className="btn-icon"
          style={{ width: '34px', height: '34px', fontSize: '18px', fontWeight: 600 }}
        >
          −
        </button>
        <span
          style={{
            fontFamily: 'Fredoka',
            fontWeight: 600,
            fontSize: '16px',
            minWidth: '16px',
            textAlign: 'center',
          }}
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => setQuantity(quantity + 1)}
          className="btn-icon"
          style={{ width: '34px', height: '34px', fontSize: '18px', fontWeight: 600 }}
        >
          +
        </button>
      </div>

      {/* Bottom Action */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          marginTop: '6px',
        }}
      >
        <div style={{ whiteSpace: 'nowrap' }}>
          <div
            style={{
              fontFamily: 'Fredoka',
              fontWeight: 700,
              fontSize: '19px',
              color: 'var(--espresso)',
            }}
          >
            ${totalPrice.toFixed(2)}
          </div>
          <span
            style={{
              fontFamily: 'Poppins',
              fontWeight: 400,
              fontSize: '11px',
              color: 'var(--text-secondary)',
            }}
          >
            Total
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className="btn-primary"
          style={{
            background: isAdded ? 'var(--success)' : 'var(--espresso)',
            transition: 'background 0.2s ease',
          }}
        >
          {isAdded ? '✓ Agregado' : 'Agregar al carrito'}
        </button>
      </div>
    </div>
  );
};
