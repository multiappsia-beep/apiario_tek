import { useState, useEffect, FormEvent } from 'react';
import api from '../services/api';
import { Intervention, Hive } from '../types';

const TYPE_LABELS: Record<string, string> = {
  inspection: 'Inspeção',
  feeding: 'Alimentação',
  treatment: 'Tratamento',
  harvest: 'Colheita',
};

const TYPE_BADGES: Record<string, string> = {
  inspection: 'badge-info',
  feeding: 'badge-success',
  treatment: 'badge-warning',
  harvest: 'badge-danger',
};

export default function InterventionsPage() {
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [hives, setHives] = useState<Hive[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [filterHive, setFilterHive] = useState('');
  const [filterType, setFilterType] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { loadHives(); }, []);
  useEffect(() => { loadInterventions(); }, [filterHive, filterType]);

  const loadHives = async () => {
    try {
      const res = await api.get('/hives');
      setHives(res.data.hives);
    } catch (err) { console.error(err); }
  };

  const loadInterventions = async () => {
    try {
      const params: Record<string, string> = {};
      if (filterHive) params.hiveId = filterHive;
      if (filterType) params.type = filterType;
      const res = await api.get('/interventions', { params });
      setInterventions(res.data.interventions);
    } catch (err) { console.error(err); }
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/interventions', {
        hiveId: formData.get('hiveId'),
        type: formData.get('type'),
        notes: formData.get('notes') || undefined,
        date: formData.get('date') || undefined,
      });
      setShowModal(false);
      loadInterventions();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Eliminar esta intervenção?')) return;
    try {
      await api.delete(`/interventions/${id}`);
      loadInterventions();
    } catch (err) { console.error(err); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Intervenções</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Nova Intervenção</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters">
        <select value={filterHive} onChange={(e) => setFilterHive(e.target.value)}>
          <option value="">Todas as colmeias</option>
          {hives.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Todos os tipos</option>
          <option value="inspection">Inspeção</option>
          <option value="feeding">Alimentação</option>
          <option value="treatment">Tratamento</option>
          <option value="harvest">Colheita</option>
        </select>
      </div>

      <div className="card">
        {interventions.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma intervenção registada.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Colmeia</th>
                  <th>Tipo</th>
                  <th>Notas</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {interventions.map(i => (
                  <tr key={i.id}>
                    <td>{new Date(i.date).toLocaleDateString('pt-PT')}</td>
                    <td>{i.hive?.name}</td>
                    <td><span className={`badge ${TYPE_BADGES[i.type]}`}>{TYPE_LABELS[i.type]}</span></td>
                    <td className="text-sm">{i.notes || '—'}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(i.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Intervenção</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Colmeia</label>
                <select name="hiveId" required>
                  <option value="">Selecionar...</option>
                  {hives.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Tipo</label>
                <select name="type" required>
                  <option value="inspection">Inspeção</option>
                  <option value="feeding">Alimentação</option>
                  <option value="treatment">Tratamento</option>
                  <option value="harvest">Colheita</option>
                </select>
              </div>
              <div className="form-group">
                <label>Data</label>
                <input name="date" type="datetime-local" />
              </div>
              <div className="form-group">
                <label>Notas</label>
                <textarea name="notes" rows={3} placeholder="Observações, resultados, produtos utilizados..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Registar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
