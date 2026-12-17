export type Size = 'S' | 'M' | 'L';
export type PaymentMethod = 'Pago móvil' | 'Transferencia' | 'Zelle' | 'Tarjeta' | 'Efectivo';
export type OrderStatus = 'Recibido' | 'Preparando' | 'En camino' | 'Entregado' | 'Cancelado';

export interface Product {
  id: string;
  name: string;
  category: 'Caliente' | 'Frío' | 'Postres' | 'Combos';
  price: number; // Base price for Size M
  rating: number;
  reviewsCount: number;
  description: string;
  emoji: string;
  bgColor?: string;
  steam?: boolean;
  ingredients?: string[];
  popular?: boolean;
}

export interface CartItem {
  id: string;
  product: Product;
  size: Size;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface User {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  miauditos: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  address: string;
  addressDetails: string;
  paymentMethod: PaymentMethod;
  paymentProofUrl?: string;
  referenceNumber?: string;
  senderPhone?: string;
  status: OrderStatus;
  /** Solo con API: Pendiente | En revisión | Verificado | Rechazado | Contra entrega */
  paymentStatus?: string;
  createdAt: Date;
  estimatedMinutes: number;
}

export type ScreenId =
  | 'onboarding'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'verify-otp'
  | 'new-password'
  | 'home'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'payment-proof'
  | 'processing'
  | 'confirmed';

export type NavigateHandler = (screen: ScreenId) => void;

export interface PaymentProof {
  image: string | null;
  reference: string;
  phone: string;
  bank: string;
}
