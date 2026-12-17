import { useEffect, useState } from 'react';
import { api, Promo } from '../api';

export function Promos() {
  const [rows, setRows] = useState<Promo[]>([]);
  const [code, setCode] = useState('');
  const [rate, setRate] = useState('10');
  const [cap, setCap] = useState('4.00');
  const [error, setError] = useState('');
  const load = () => api.get<Promo[]>('/admin/promos').then(setRows);
  useEffect(() => { load(); }, []);

  const save = async (p: Promo) => {
    try { await api.send('PUT', '/admin/promos', p); setError(''); load(); } catch (e) { setError((e as Error).message); }
  };
  return (
    <>
      <h2>Cupones</h2>
      <div className="card"><table>
        <thead><tr><th>Código</th><th>Descuento</th><th>Tope</th><th>Estado</th><th></th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.code}><td><b>{p.code}</b></td><td>{Math.round(p.rate * 100)}%</td><td>${p.max_discount}</td><td>{p.active ? 'Activo' : 'Inactivo'}</td>
            <td><button className="link" onClick={() => save({ ...p, active: !p.active })}>{p.active ? 'Desactivar' : 'Activar'}</button></td></tr>))}</tbody></table></div>
      <form className="card detail" onSubmit={(e) => { e.preventDefault(); save({ code, rate: Number(rate) / 100, max_discount: cap, active: true }); setCode(''); }}>
        <h3>Nuevo cupón</h3>
        <div className="two">
          <label>Código<input required minLength={3} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /></label>
          <label>% de descuento<input required type="number" min="1" max="100" value={rate} onChange={(e) => setRate(e.target.value)} /></label>
          <label>Tope en $<input required type="number" step="0.01" min="0" value={cap} onChange={(e) => setCap(e.target.value)} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn">Crear / actualizar</button>
      </form>
    </>
  );
}
