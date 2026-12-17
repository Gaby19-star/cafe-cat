import { useEffect, useState } from 'react';
import { api, Stats } from '../api';

export function Dashboard({ goOrders }: { goOrders: () => void }) {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { api.get<Stats>('/admin/stats').then(setS); }, []);
  if (!s) return <p>Cargando…</p>;
  const cards: [string, string | number][] = [
    ['Pedidos', s.orders_total], ['Ingresos verificados', `$${s.revenue.toFixed(2)}`],
    ['Clientes', s.customers], ['Productos activos', s.products],
  ];
  return (
    <>
      <h2>Resumen</h2>
      {s.pending_payments > 0 && (
        <div className="alert" onClick={goOrders}>⚠️ {s.pending_payments} comprobante(s) esperan verificación — ver pedidos</div>
      )}
      <div className="grid">{cards.map(([k, v]) => <div className="card stat" key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      <h3>Pedidos por estado</h3>
      <div className="grid">
        {['Recibido', 'Preparando', 'En camino', 'Entregado', 'Cancelado'].map((k) => (
          <div className="card stat" key={k}><span>{k}</span><b>{s.orders_by_status[k] ?? 0}</b></div>
        ))}
      </div>
    </>
  );
}
