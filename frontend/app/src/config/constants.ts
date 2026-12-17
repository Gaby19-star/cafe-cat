import { Size } from '../types';

export const SHIPPING_FEE = 1.5;
export const PROMO_CODE = 'MIAU20';
export const PROMO_RATE = 0.2;
export const PROMO_MAX_DISCOUNT = 4;
export const ESTIMATED_MINUTES = 18;
export const SIZE_MULTIPLIER: Record<Size, number> = { S: 0.9, M: 1, L: 1.25 };

export const round2 = (n: number) => parseFloat(n.toFixed(2));
