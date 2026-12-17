import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Product, CartItem, User, Order, OrderStatus, PaymentMethod, PaymentProof, ScreenId, Size } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { API_ENABLED, ApiConfig, ApiOrder, ApiProduct, ApiUser, ApiError, post, request, toOrder, toProduct, toUser, tokenStore } from '../api/client';
import {
  ESTIMATED_MINUTES, PROMO_CODE, PROMO_MAX_DISCOUNT, PROMO_RATE, SHIPPING_FEE, SIZE_MULTIPLIER, round2,
} from '../config/constants';

const TOAST_MS = 2800;

export interface ShopConfig {
  shippingFee: number;
  promos: { code: string; rate: number; maxDiscount: number }[];
}
const DEFAULT_CONFIG: ShopConfig = {
  shippingFee: SHIPPING_FEE,
  promos: [{ code: PROMO_CODE, rate: PROMO_RATE, maxDiscount: PROMO_MAX_DISCOUNT }],
};

const computeTotals = (items: CartItem[], promo: string | null, cfg: ShopConfig = DEFAULT_CONFIG) => {
  const subtotal = round2(items.reduce((sum, i) => sum + i.totalPrice, 0));
  const shipping = items.length > 0 ? cfg.shippingFee : 0;
  const rule = promo ? cfg.promos.find((p) => p.code === promo) : undefined;
  const discount = rule ? round2(Math.min(subtotal * rule.rate, rule.maxDiscount)) : 0;
  return { subtotal, shipping, discount, total: round2(Math.max(0, subtotal + shipping - discount)) };
};

const makeItem = (id: string, product: Product, size: Size, quantity: number): CartItem => {
  const unitPrice = round2(product.price * SIZE_MULTIPLIER[size]);
  return { id, product, size, quantity, unitPrice, totalPrice: round2(unitPrice * quantity) };
};

interface ShopContextType {
  // Navigation
  currentScreen: ScreenId;
  navigateTo: (screen: ScreenId, data?: { product?: Product }) => void;
  goBack: () => void;
  viewMode: 'interactive' | 'showcase';
  setViewMode: (mode: 'interactive' | 'showcase') => void;

  // Products & Detail
  products: Product[];
  selectedProduct: Product;
  setSelectedProduct: (product: Product) => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, size: Size, quantity: number) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  promoCode: string;
  appliedPromo: string | null;
  setPromoCode: (code: string) => void;
  applyPromoCode: (code?: string) => boolean;

  // User & Auth
  user: User | null;
  isLoggedIn: boolean;
  /** true cuando la app habla con la API; false = modo demo */
  apiEnabled: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  recoveryEmail: string;
  setRecoveryEmail: (email: string) => void;
  requestPasswordReset: (email: string) => Promise<boolean>;
  verifyOtp: (code: string) => Promise<boolean>;
  resetPassword: (newPassword: string) => Promise<boolean>;

  // Checkout & Orders
  selectedPaymentMethod: PaymentMethod;
  setSelectedPaymentMethod: (method: PaymentMethod) => void;
  selectedAddress: { title: string; details: string };
  setSelectedAddress: (addr: { title: string; details: string }) => void;
  paymentProof: PaymentProof;
  setPaymentProof: React.Dispatch<React.SetStateAction<PaymentProof>>;
  activeOrder: Order | null;
  /** Crea el pedido (en API: el servidor calcula los precios). null si falló. */
  createOrder: () => Promise<Order | null>;
  /** Marca el pago como enviado: el pedido pasa a «Preparando» y se vacía el carrito. */
  submitPaymentProof: (file?: File | null, proof?: PaymentProof) => Promise<boolean>;
  updateOrderStatus: (status: OrderStatus) => void;

  // Toasts
  toast: string | null;
  showToast: (msg: string) => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [config, setConfig] = useState<ShopConfig>(DEFAULT_CONFIG);
  const resetToken = useRef<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product>(INITIAL_PRODUCTS[0]);
  const [favorites, setFavorites] = useState<string[]>(['latte-vainilla']);
  const [viewMode, setViewMode] = useState<'interactive' | 'showcase'>('interactive');

  // Navigation
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('onboarding');
  const [, setHistory] = useState<ScreenId[]>(['onboarding']);

  // Auth State
  const [user, setUser] = useState<User | null>(API_ENABLED ? null : {
    name: 'Genesis García',
    email: 'genesis@correo.com',
    phone: '+58 412 123 4567',
    avatar: '🐱',
    miauditos: 140,
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(!API_ENABLED);
  const [recoveryEmail, setRecoveryEmail] = useState<string>('genesis@correo.com');

  // Cart State (Initialized with sample items matching the mockup)
  const [cart, setCart] = useState<CartItem[]>(API_ENABLED ? [] : [
    makeItem('cart-1', INITIAL_PRODUCTS[0], 'M', 1), // Latte Vainilla
    makeItem('cart-2', INITIAL_PRODUCTS[1], 'S', 2), // Cappuccino
    makeItem('cart-3', INITIAL_PRODUCTS[5], 'M', 1), // Galleta de avena
  ]);

  const [promoCode, setPromoCode] = useState<string>(API_ENABLED ? '' : PROMO_CODE);
  const [appliedPromo, setAppliedPromo] = useState<string | null>(API_ENABLED ? null : PROMO_CODE);

  // Checkout State
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('Tarjeta');
  const [selectedAddress, setSelectedAddress] = useState({
    title: 'Casa',
    details: 'Av. Principal, Res. Los Cafetos, Piso 3, Apt 3B',
  });
  const [paymentProof, setPaymentProof] = useState<PaymentProof>(
    API_ENABLED
      ? { image: null, reference: '', phone: '', bank: 'Pago móvil' }
      : { image: 'captura_pago.jpg', reference: '000123456789', phone: '0412-1234567', bank: 'Pago móvil' }
  );

  const [activeOrder, setActiveOrder] = useState<Order | null>(() => API_ENABLED ? null : ({
    id: 'order-1',
    orderNumber: 'CC-4821',
    items: [...cart],
    ...computeTotals(cart, PROMO_CODE),
    address: 'Casa',
    addressDetails: 'Av. Principal, Res. Los Cafetos, Piso 3, Apt 3B',
    paymentMethod: 'Tarjeta',
    referenceNumber: '000123456789',
    status: 'Preparando',
    createdAt: new Date(),
    estimatedMinutes: ESTIMATED_MINUTES,
  }));

  const [toast, setToast] = useState<string | null>(null);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const navigateTo = useCallback((screen: ScreenId, data?: { product?: Product }) => {
    if (data?.product) setSelectedProduct(data.product);
    setHistory((prev) => (prev[prev.length - 1] === screen ? prev : [...prev, screen]));
    setCurrentScreen(screen);
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) {
        setCurrentScreen('home');
        return prev;
      }
      const next = prev.slice(0, -1);
      setCurrentScreen(next[next.length - 1]);
      return next;
    });
  }, []);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Cart Calculations
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const { subtotal, shipping, discount, total } = computeTotals(cart, appliedPromo, config);

  const addToCart = (product: Product, size: Size, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id && i.size === size);
      if (existing) {
        return prev.map((i) => {
          if (i !== existing) return i;
          const qty = i.quantity + quantity;
          return { ...i, quantity: qty, totalPrice: round2(qty * i.unitPrice) };
        });
      }
      return [...prev, makeItem(`cart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, product, size, quantity)];
    });
    showToast(`¡${product.name} agregado al carrito! 🐾`);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === cartItemId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null;
            return {
              ...item,
              quantity: newQty,
              totalPrice: round2(newQty * item.unitPrice),
            };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const applyPromoCode = (codeToApply?: string) => {
    const code = (codeToApply || promoCode).trim().toUpperCase();
    const found = config.promos.find((p) => p.code === code);
    if (found) {
      setAppliedPromo(found.code);
      showToast(`¡Cupón ${found.code} aplicado! (-${Math.round(found.rate * 100)}%) 🎉`);
      return true;
    }
    showToast('Cupón inválido');
    return false;
  };

  // Auth Functions
  const fail = (e: unknown) => { showToast(e instanceof ApiError ? e.message : 'Ocurrió un error, intenta de nuevo'); return false; };

  const startSession = (res: { access_token: string; user: ApiUser }) => {
    tokenStore.set(res.access_token);
    setUser(toUser(res.user));
    setIsLoggedIn(true);
  };

  const login = async (email: string, password: string) => {
    if (API_ENABLED) {
      try { startSession(await post('/auth/login', { email, password })); } catch (e) { return fail(e); }
    } else {
      setUser({ name: email.split('@')[0] || 'Genesis', email, phone: '+58 412 123 4567', avatar: '🐱', miauditos: 140 });
      setIsLoggedIn(true);
    }
    showToast('¡Bienvenido a Coffee Cat! ☕');
    return true;
  };

  const register = async (name: string, email: string, phone: string, password: string) => {
    if (API_ENABLED) {
      try { startSession(await post('/auth/register', { name, email, phone, password })); } catch (e) { return fail(e); }
    } else {
      setUser({ name, email, phone, avatar: '🐱', miauditos: 50 });
      setIsLoggedIn(true);
    }
    showToast('¡Cuenta creada con éxito! +50 miauditos 🎉');
    return true;
  };

  const logout = () => {
    tokenStore.clear();
    setUser(null);
    setIsLoggedIn(false);
    setActiveOrder(null);
    showToast('Sesión cerrada');
  };

  const requestPasswordReset = async (email: string) => {
    setRecoveryEmail(email);
    if (!API_ENABLED) {
      showToast(`Código de 4 dígitos enviado a ${email} ✉️`);
      return true;
    }
    try {
      const r = await post<{ dev_code: string | null }>('/auth/forgot', { email });
      // En desarrollo el servidor devuelve el código para poder probar sin correo
      showToast(r.dev_code ? `Código (modo desarrollo): ${r.dev_code}` : `Código de 4 dígitos enviado a ${email} ✉️`);
      return true;
    } catch (e) { return fail(e); }
  };

  const verifyOtp = async (code: string) => {
    if (!API_ENABLED) return true;
    try {
      const r = await post<{ reset_token: string }>('/auth/verify-otp', { email: recoveryEmail, code });
      resetToken.current = r.reset_token;
      return true;
    } catch (e) { return fail(e); }
  };

  const resetPassword = async (newPassword: string) => {
    if (API_ENABLED) {
      try { await post('/auth/reset-password', { reset_token: resetToken.current, new_password: newPassword }); } catch (e) { return fail(e); }
      resetToken.current = null;
    }
    showToast('¡Contraseña actualizada! Inicia sesión ahora');
    return true;
  };

  // Checkout and Order Management
  const createOrder = async (): Promise<Order | null> => {
    if (API_ENABLED) {
      try {
        const o = await post<ApiOrder>('/orders', {
          items: cart.map((i) => ({ product_id: i.product.id, size: i.size, quantity: i.quantity })),
          address_title: selectedAddress.title,
          address_details: selectedAddress.details,
          payment_method: selectedPaymentMethod,
          promo_code: appliedPromo,
        });
        const order = toOrder(o, products);
        setActiveOrder(order);
        return order;
      } catch (e) { fail(e); return null; }
    }
    const newOrder: Order = {
      id: `order-${Date.now()}`,
      orderNumber: `CC-${Math.floor(1000 + Math.random() * 9000)}`,
      items: [...cart],
      subtotal, shipping, discount, total,
      address: selectedAddress.title,
      addressDetails: selectedAddress.details,
      paymentMethod: selectedPaymentMethod,
      referenceNumber: paymentProof.reference || '000123456789',
      status: 'Recibido',
      createdAt: new Date(),
      estimatedMinutes: ESTIMATED_MINUTES,
    };
    setActiveOrder(newOrder);
    return newOrder;
  };

  const submitPaymentProof = async (file?: File | null, proof: PaymentProof = paymentProof): Promise<boolean> => {
    if (API_ENABLED) {
      if (!activeOrder) return false;
      // Tarjeta/efectivo no llevan comprobante: el servidor ya dejó el pedido en «Preparando»
      if (['Pago móvil', 'Transferencia', 'Zelle'].includes(activeOrder.paymentMethod)) {
        const form = new FormData();
        form.set('reference', proof.reference.trim());
        form.set('bank', proof.bank);
        form.set('phone', proof.phone);
        if (file) form.set('file', file);
        try {
          const o = await request<ApiOrder>(`/orders/${activeOrder.id}/proof`, { method: 'POST', body: form });
          setActiveOrder(toOrder(o, products));
        } catch (e) { return fail(e); }
      }
    } else {
      setActiveOrder((prev) => (prev ? { ...prev, status: 'Preparando', referenceNumber: paymentProof.reference || prev.referenceNumber } : prev));
    }
    return true;
  };

  const updateOrderStatus = (status: OrderStatus) => {
    setActiveOrder((prev) => (prev ? { ...prev, status } : prev));
  };

  // Carga inicial desde la API: catálogo, configuración y sesión guardada
  useEffect(() => {
    if (!API_ENABLED) return;
    request<ApiProduct[]>('/products').then((r) => setProducts(r.map(toProduct))).catch(() => showToast('No se pudo cargar el menú'));
    request<ApiConfig>('/config')
      .then((c) => setConfig({ shippingFee: c.shipping_fee, promos: c.promos.map((p) => ({ code: p.code, rate: p.rate, maxDiscount: Number(p.max_discount) })) }))
      .catch(() => undefined);
    if (tokenStore.get()) {
      request<ApiUser>('/auth/me').then((u) => { setUser(toUser(u)); setIsLoggedIn(true); }).catch(() => { tokenStore.clear(); });
    }
  }, [showToast]);

  // Seguimiento del pedido: consulta el estado mientras el cliente espera
  const trackedId = activeOrder?.id;
  const trackedFinal = activeOrder?.status === 'Entregado' || activeOrder?.status === 'Cancelado';
  useEffect(() => {
    if (!API_ENABLED || !trackedId || trackedFinal || !['processing', 'confirmed'].includes(currentScreen)) return;
    const poll = () => request<ApiOrder>(`/orders/${trackedId}`).then((o) => setActiveOrder(toOrder(o, products))).catch(() => undefined);
    const t = setInterval(poll, 5000);
    return () => clearInterval(t);
  }, [trackedId, trackedFinal, currentScreen, products]);

  return (
    <ShopContext.Provider
      value={{
        currentScreen,
        navigateTo,
        goBack,
        viewMode,
        setViewMode,
        products,
        selectedProduct,
        setSelectedProduct,
        favorites,
        toggleFavorite,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        subtotal,
        shipping,
        discount,
        total,
        promoCode,
        appliedPromo,
        setPromoCode,
        applyPromoCode,
        user,
        isLoggedIn,
        login,
        register,
        logout,
        apiEnabled: API_ENABLED,
        recoveryEmail,
        setRecoveryEmail,
        requestPasswordReset,
        verifyOtp,
        resetPassword,
        selectedPaymentMethod,
        setSelectedPaymentMethod,
        selectedAddress,
        setSelectedAddress,
        paymentProof,
        setPaymentProof,
        activeOrder,
        createOrder,
        submitPaymentProof,
        updateOrderStatus,
        toast,
        showToast,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within a ShopProvider');
  return context;
};
