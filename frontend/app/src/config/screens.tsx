import React from 'react';
import { ScreenId, NavigateHandler } from '../types';
import { OnboardingScreen } from '../screens/Auth/OnboardingScreen';
import { LoginScreen } from '../screens/Auth/LoginScreen';
import { RegisterScreen } from '../screens/Auth/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/Auth/ForgotPasswordScreen';
import { VerifyOtpScreen } from '../screens/Auth/VerifyOtpScreen';
import { NewPasswordScreen } from '../screens/Auth/NewPasswordScreen';
import { HomeScreen } from '../screens/Shop/HomeScreen';
import { ProductDetailScreen } from '../screens/Shop/ProductDetailScreen';
import { CartScreen } from '../screens/Shop/CartScreen';
import { CheckoutScreen } from '../screens/Checkout/CheckoutScreen';
import { PaymentProofScreen } from '../screens/Checkout/PaymentProofScreen';
import { ProcessingScreen } from '../screens/Checkout/ProcessingScreen';
import { OrderConfirmedScreen } from '../screens/Checkout/OrderConfirmedScreen';

export interface ScreenDef {
  id: ScreenId;
  /** Número de pantalla en el diseño de Figma */
  num: string;
  /** Nombre corto (pastillas y selector) */
  name: string;
  /** Etiqueta bajo el teléfono */
  label: string;
  bottomNav?: boolean;
  render: (onNavigate?: NavigateHandler, interactive?: boolean) => React.ReactNode;
}

/** Única fuente de verdad del flujo: App y ShowcaseBoard leen de aquí. */
export const SCREENS: ScreenDef[] = [
  { id: 'onboarding', num: '01', name: 'Onboarding', label: 'ONBOARDING', render: (n) => <OnboardingScreen onNavigate={n} /> },
  { id: 'login', num: '02', name: 'Login', label: 'INICIAR SESIÓN', render: (n) => <LoginScreen onNavigate={n} /> },
  { id: 'register', num: '03', name: 'Registro', label: 'REGISTRO DE CLIENTE', render: (n) => <RegisterScreen onNavigate={n} /> },
  { id: 'home', num: '04', name: 'Home', label: 'HOME', bottomNav: true, render: (n) => <HomeScreen onNavigate={n} /> },
  { id: 'product-detail', num: '05', name: 'Detalle', label: 'DETALLE DE PRODUCTO', render: (n) => <ProductDetailScreen onNavigate={n} /> },
  { id: 'cart', num: '06', name: 'Carrito', label: 'CARRITO', render: (n) => <CartScreen onNavigate={n} /> },
  { id: 'checkout', num: '07', name: 'Checkout', label: 'CHECKOUT', render: (n) => <CheckoutScreen onNavigate={n} /> },
  { id: 'payment-proof', num: '08', name: 'Comprobante', label: 'COMPROBANTE DE PAGO', render: (n) => <PaymentProofScreen onNavigate={n} /> },
  { id: 'processing', num: '09', name: 'Procesando', label: 'PROCESANDO PAGO', render: (n, interactive) => <ProcessingScreen onNavigate={n} autoForward={interactive} /> },
  { id: 'confirmed', num: '10', name: 'Confirmado', label: 'PEDIDO CONFIRMADO', render: (n) => <OrderConfirmedScreen onNavigate={n} /> },
  { id: 'forgot-password', num: '11', name: 'Recuperar', label: 'RECUPERAR CONTRASEÑA', render: (n) => <ForgotPasswordScreen onNavigate={n} /> },
  { id: 'verify-otp', num: '12', name: 'OTP', label: 'VERIFICAR CÓDIGO', render: (n) => <VerifyOtpScreen onNavigate={n} /> },
  { id: 'new-password', num: '13', name: 'Nueva Clave', label: 'CREAR NUEVA CONTRASEÑA', render: (n) => <NewPasswordScreen onNavigate={n} /> },
];

export const getScreen = (id: ScreenId) => SCREENS.find((s) => s.id === id) ?? SCREENS[0];
