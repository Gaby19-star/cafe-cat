import { useCallback, useEffect, useState } from 'react';
import { api, Order } from '../api';

const STATUSES = ['Recibido', 'Preparando', 'En camino', 'Entregado', 'Cancelado'];

function Proof({ id }: { id: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let u: string | null = null;
    api.blob(`/admin/orders/${id}/proof`).then((x) => { u = x; setUrl(x); }).catch(() => setErr(true));
    return () => { if (u) URL.revokeObjectURL(u); };
  }, [id]);
  if (err) return <p className="muted">No se pudo cargar el comprobante.</p>;
  return url ? <a href={url} target="_blank" rel="noreferrer"><img className="proof" src={url} alt="Comprobante" /></a> : <p className="muted">Cargando comprobante…</p>;
}

export function Orders() {
  const [rows, setRows] = useState<Order[]>([]);
  const [filter, setFilter] = useState('');
  const [sel, setSel] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get<Order[]>(`/admin/orders${filter ? `?status=${encodeURIComponent(filter)}` : ''}`).then(setRows).catch((e) => setError(e.message));
  }, [filter]);
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [load]);

  const patch = async (o: Order, body: Partial<Pick<Order, 'status' | 'payment_status'>>) => {
    try {
      const upd = await api.send<Order>('PATCH', `/admin/orders/${o.id}`, body);
      setSel(upd);
      load();
    } catch (e) { setError((e as Error).message); }
  };

  return (
    <>
      <div className="row"><h2>Pedidos</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Todos</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="card"><table>
        <thead><tr><th>#</th><th>Cliente</th><th>Total</th><th>Pago</th><th>Estado</th><th>Fecha</th></tr></thead>
        <tbody>{rows.map((o) => (
          <tr key={o.id} onClick={() => setSel(o)} className={sel?.id === o.id ? 'sel' : ''}>
            <td>{o.number}</td><td>{o.customer_name}</td><td>${o.total}</td>
            <td><span className={`pill p-${o.payment_status.replace(/\s/g, '')}`}>{o.payment_status}</span></td>
            <td><span className="pill">{o.status}</span></td><td>{new Date(o.created_at).toLocaleString()}</td>
          </tr>))}
          {!rows.length && <tr><td colSpan={6} className="muted">Sin pedidos</td></tr>}
        </tbody></table></div>

      {sel && (
        <div className="card detail">
          <div className="row"><h3>Pedido {sel.number}</h3><button className="link" onClick={() => setSel(null)}>Cerrar ✕</button></div>
          <p><b>{sel.customer_name}</b> · {sel.customer_email} · {sel.customer_phone}</p>
          <p>📍 {sel.address_title}: {sel.address_details}</p>
          <ul>{sel.items.map((i, k) => <li key={k}>{i.emoji} {i.quantity}× {i.product_name} ({i.size}) — ${i.total_price}</li>)}</ul>
          <p className="muted">Subtotal ${sel.subtotal} · Envío ${sel.shipping} · Descuento −${sel.discount}{sel.promo_code ? ` (${sel.promo_code})` : ''} · <b>Total ${sel.total}</b></p>
          <p>💳 {sel.payment_method}{sel.reference && <> · Ref. <b>{sel.reference}</b> · {sel.bank} · {sel.sender_phone}</>}</p>
          {sel.has_proof && <Proof id={sel.id} />}
          {sel.payment_status === 'En revisión' && (
            <div className="row">
              <button className="btn ok" onClick={() => patch(sel, { payment_status: 'Verificado' })}>✓ Verificar pago</button>
              <button className="btn bad" onClick={() => patch(sel, { payment_status: 'Rechazado' })}>✕ Rechazar</button>
            </div>)}
          <label>Estado del pedido
            <select value={sel.status} onChange={(e) => patch(sel, { status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
        </div>)}
    </>
  );
}
