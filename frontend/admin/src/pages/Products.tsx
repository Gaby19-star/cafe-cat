import { useEffect, useState } from 'react';
import { api, Product } from '../api';

const EMPTY = { name: '', category: 'Caliente', price: '', description: '', emoji: '☕', steam: false, popular: false, active: true, ingredients: '' };
type Form = typeof EMPTY;

export function Products() {
  const [rows, setRows] = useState<Product[]>([]);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [f, setF] = useState<Form>(EMPTY);
  const [error, setError] = useState('');
  const load = () => api.get<Product[]>('/admin/products').then(setRows);
  useEffect(() => { load(); }, []);

  const edit = (p: Product | null) => {
    setError('');
    setEditing(p ? p.id : 'new');
    setF(p ? { ...p, ingredients: p.ingredients.join(', ') } : EMPTY);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = { ...f, price: f.price, ingredients: f.ingredients.split(',').map((s) => s.trim()).filter(Boolean) };
    try {
      if (editing === 'new') await api.send('POST', '/admin/products', body);
      else await api.send('PUT', `/admin/products/${editing}`, body);
      setEditing(null);
      load();
    } catch (err) { setError((err as Error).message); }
  };
  const toggle = async (p: Product) => { await api.send('PUT', `/admin/products/${p.id}`, { active: !p.active }); load(); };
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  return (
    <>
      <div className="row"><h2>Productos</h2><button className="btn" onClick={() => edit(null)}>+ Nuevo</button></div>
      <div className="card"><table>
        <thead><tr><th></th><th>Nombre</th><th>Categoría</th><th>Precio (M)</th><th>Estado</th><th></th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.id} className={p.active ? '' : 'off'}>
            <td>{p.emoji}</td><td>{p.name}</td><td>{p.category}</td><td>${p.price}</td>
            <td>{p.active ? 'Activo' : 'Oculto'}</td>
            <td><button className="link" onClick={() => edit(p)}>Editar</button> <button className="link" onClick={() => toggle(p)}>{p.active ? 'Ocultar' : 'Mostrar'}</button></td>
          </tr>))}</tbody></table></div>

      {editing && (
        <form className="card detail" onSubmit={save}>
          <h3>{editing === 'new' ? 'Nuevo producto' : 'Editar producto'}</h3>
          <div className="two">
            <label>Nombre<input required value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
            <label>Emoji<input required maxLength={4} value={f.emoji} onChange={(e) => set('emoji', e.target.value)} /></label>
            <label>Categoría<select value={f.category} onChange={(e) => set('category', e.target.value)}>
              {['Caliente', 'Frío', 'Postres', 'Combos'].map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Precio base (tamaño M)<input required type="number" step="0.01" min="0.01" value={f.price} onChange={(e) => set('price', e.target.value)} /></label>
          </div>
          <label>Descripción<textarea rows={3} value={f.description} onChange={(e) => set('description', e.target.value)} /></label>
          <label>Ingredientes (separados por coma)<input value={f.ingredients} onChange={(e) => set('ingredients', e.target.value)} /></label>
          <div className="row">
            <label className="check"><input type="checkbox" checked={f.steam} onChange={(e) => set('steam', e.target.checked)} /> Con vapor</label>
            <label className="check"><input type="checkbox" checked={f.popular} onChange={(e) => set('popular', e.target.checked)} /> Popular</label>
            <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} /> Activo</label>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="row"><button className="btn">Guardar</button><button type="button" className="link" onClick={() => setEditing(null)}>Cancelar</button></div>
        </form>)}
    </>
  );
}
