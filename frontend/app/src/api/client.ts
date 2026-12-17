import { CartItem, Order, OrderStatus, PaymentMethod, Product, Size, User } from '../types';

/** Si VITE_API_URL no está definida, la app corre en modo demo (datos locales, sin servidor). */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '');
export const API_ENABLED = API_URL !== '';

const KEY = 'cc_token';
export const tokenStore = {
  get: (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (t: string) => { try { localStorage.setItem(KEY, t); } catch { /* almacenamiento no disponible */ } },
  clear: () => { try { localStorage.removeItem(KEY); } catch { /* idem */ } },
};

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const t = tokenStore.get();
  if (t) headers.set('Authorization', `Bearer ${t}`);
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor');
  }
  if (!res.ok) {
    let msg = 'Ocurrió un error, intenta de nuevo';
    try {
      const d = await res.json();
      if (typeof d.detail === 'string') msg = d.detail;
      else if (Array.isArray(d.detail)) msg = 'Revisa los datos ingresados';
    } catch { /* sin cuerpo */ }
    throw new ApiError(res.status, msg);
  }
  return res.json() as Promise<T>;
}

export const post = <T,>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) });

// ---- Tipos del servidor y mapeo a los tipos de la app
interface ApiProduct {
  id: string; name: string; category: Product['category']; price: string | number; rating: number;
  reviews_count: number; description: string; emoji: string; steam: boolean; popular: boolean; ingredients: string[];
}
export interface ApiUser { name: string; email: string; phone: string; avatar: string; miauditos: number }
interface ApiOrder {
  id: number; number: string; subtotal: string; shipping: string; discount: string; total: string;
  address_title: string; address_details: string; payment_method: PaymentMethod; status: OrderStatus;
  payment_status: string; reference: string | null; sender_phone: string | null; estimated_minutes: number;
  created_at: string;
  items: { product_id: string; product_name: string; emoji: string; size: Size; quantity: number; unit_price: string; total_price: string }[];
}
export interface ApiConfig {
  shipping_fee: number; estimated_minutes: number; promos: { code: string; rate: number; max_discount: string }[];
}

export const toProduct = (p: ApiProduct): Product => ({
  id: p.id, name: p.name, category: p.category, price: Number(p.price), rating: p.rating, reviewsCount: p.reviews_count,
  description: p.description, emoji: p.emoji, steam: p.steam, popular: p.popular, ingredients: p.ingredients,
});

export const toUser = (u: ApiUser): User => ({ name: u.name, email: u.email, phone: u.phone, avatar: u.avatar, miauditos: u.miauditos });

export const toOrder = (o: ApiOrder, catalog: Product[]): Order => ({
  id: String(o.id),
  orderNumber: o.number,
  items: o.items.map((i, k): CartItem => ({
    id: `${o.id}-${k}`,
    product: catalog.find((p) => p.id === i.product_id) ?? {
      id: i.product_id, name: i.product_name, emoji: i.emoji, category: 'Caliente', price: Number(i.unit_price),
      rating: 5, reviewsCount: 0, description: '',
    },
    size: i.size, quantity: i.quantity, unitPrice: Number(i.unit_price), totalPrice: Number(i.total_price),
  })),
  subtotal: Number(o.subtotal), shipping: Number(o.shipping), discount: Number(o.discount), total: Number(o.total),
  address: o.address_title, addressDetails: o.address_details, paymentMethod: o.payment_method,
  referenceNumber: o.reference ?? undefined, senderPhone: o.sender_phone ?? undefined,
  status: o.status, paymentStatus: o.payment_status, createdAt: new Date(o.created_at), estimatedMinutes: o.estimated_minutes,
});

export type { ApiOrder, ApiProduct };
