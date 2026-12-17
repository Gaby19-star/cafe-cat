import { useEffect, useState } from 'react';
import { api, token } from './api';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { Products } from './pages/Products';
import { Promos } from './pages/Promos';

const TABS = [
  { id: 'dashboard', label: '📊 Resumen' },
  { id: 'orders', label: '🧾 Pedidos' },
  { id: 'products', label: '☕ Productos' },
  { id: 'promos', label: '🎟️ Cupones' },
] as const;
type Tab = (typeof TABS)[number]['id'];

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await api.send<{ access_token: string; user: { role: string } }>('POST', '/auth/login', { email, password });
      if (r.user.role !== 'admin') throw new Error('Esta cuenta no es de administrador');
      token.set(r.access_token);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card login" onSubmit={submit}>
      <div className="logo">🐱</div>
      <h1>Coffee Cat Admin</h1>
      <label>Correo<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Contraseña<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
    </form>
  );
}

export function App() {
  const [authed, setAuthed] = useState(!!token.get());
  const [tab, setTab] = useState<Tab>('dashboard');

  // Si el token expira, cualquier 401 regresa al login
  useEffect(() => {
    if (!authed) return;
    api.get('/admin/stats').catch(() => { token.clear(); setAuthed(false); });
  }, [authed]);

  if (!authed) return <div className="center"><Login onDone={() => setAuthed(true)} /></div>;

  return (
    <div className="shell">
      <aside>
        <div className="brand">🐱 Coffee Cat</div>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'nav active' : 'nav'} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
        <button className="nav out" onClick={() => { token.clear(); setAuthed(false); }}>Cerrar sesión</button>
      </aside>
      <main>
        {tab === 'dashboard' && <Dashboard goOrders={() => setTab('orders')} />}
        {tab === 'orders' && <Orders />}
        {tab === 'products' && <Products />}
        {tab === 'promos' && <Promos />}
      </main>
    </div>
  );
}
