const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
const KEY = 'cc_admin_token';

export const token = {
  get: () => localStorage.getItem(KEY),
  set: (t: string) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
};

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function raw(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const t = token.get();
  if (t) headers.set('Authorization', `Bearer ${t}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      const d = await res.json();
      msg = typeof d.detail === 'string' ? d.detail : 'Datos inválidos';
    } catch { /* sin cuerpo */ }
    throw new ApiError(res.status, msg);
  }
  return res;
}

export const api = {
  get: async <T,>(p: string) => (await raw(p)).json() as Promise<T>,
  send: async <T,>(method: string, p: string, body: unknown) =>
    (await raw(p, { method, body: JSON.stringify(body) })).json() as Promise<T>,
  blob: async (p: string) => URL.createObjectURL(await (await raw(p)).blob()),
};

export interface OrderItem { product_name: string; emoji: string; size: string; quantity: number; total_price: string }
export interface Order {
  id: number; number: string; total: string; subtotal: string; shipping: string; discount: string; promo_code: string | null;
  status: string; payment_status: string; payment_method: string; reference: string | null; bank: string | null;
  sender_phone: string | null; has_proof: boolean; address_title: string; address_details: string; created_at: string;
  customer_name: string; customer_email: string; customer_phone: string; items: OrderItem[];
}
export interface Product {
  id: string; name: string; category: string; price: string; description: string; emoji: string;
  steam: boolean; popular: boolean; active: boolean; ingredients: string[];
}
export interface Promo { code: string; rate: number; max_discount: string; active: boolean }
export interface Stats {
  orders_total: number; orders_by_status: Record<string, number>; pending_payments: number;
  revenue: number; customers: number; products: number;
}
