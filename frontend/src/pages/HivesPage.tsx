import { useState, useEffect, FormEvent } from 'react';
import api from '../services/api';
import { Hive, Apiary, Device } from '../types';

export default function HivesPage() {
  const [hives, setHives] = useState<Hive[]>([]);
  const [apiaries, setApiaries] = useState<Apiary[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [showHiveModal, setShowHiveModal] = useState(false);
  const [showApiaryModal, setShowApiaryModal] = useState(false);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [hivesRes, apiariesRes, devicesRes] = await Promise.all([
        api.get('/hives'),
        api.get('/apiaries'),
        api.get('/devices'),
      ]);
      setHives(hivesRes.data.hives);
      setApiaries(apiariesRes.data.apiaries);
      setDevices(devicesRes.data.devices);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateApiary = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/apiaries', {
        name: formData.get('name'),
        location: formData.get('location') || undefined,
      });
      setShowApiaryModal(false);
      loadData();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  };

  const handleCreateHive = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/hives', {
        name: formData.get('name'),
        position: formData.get('position') || undefined,
        apiaryId: formData.get('apiaryId'),
      });
      setShowHiveModal(false);
      loadData();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  };

  const handleCreateDevice = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/devices', {
        deviceId: formData.get('deviceId'),
        model: formData.get('model') || undefined,
        hiveId: formData.get('hiveId') || undefined,
      });
      setShowDeviceModal(false);
      loadData();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  };

  const handleDeleteHive = async (id: string) => {
    if (!confirm('Eliminar esta colmeia?')) return;
    try {
      await api.delete(`/hives/${id}`);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Colmeias e Dispositivos</h1>
        <div className="flex gap-1">
          <button className="btn btn-secondary btn-sm" onClick={() => setShowApiaryModal(true)}>+ Apiário</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowDeviceModal(true)}>+ Dispositivo</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowHiveModal(true)}>+ Colmeia</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Apiaries */}
      <div className="card mb-2">
        <div className="card-header"><h2>Apiários</h2></div>
        <div className="grid grid-3">
          {apiaries.map(a => (
            <div key={a.id} className="card" style={{ border: '1px solid var(--border)' }}>
              <strong>{a.name}</strong>
              <p className="text-sm text-muted">{a.location || 'Sem localização'}</p>
              <p className="text-sm">{a.hives?.length || 0} colmeias</p>
            </div>
          ))}
        </div>
        {apiaries.length === 0 && <p className="text-muted">Nenhum apiário registado.</p>}
      </div>

      {/* Hives */}
      <div className="card mb-2">
        <div className="card-header"><h2>Colmeias</h2></div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Apiário</th>
                <th>Posição</th>
                <th>Estado</th>
                <th>Dispositivo</th>
                <th>Última Leitura</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {hives.map(h => (
                <tr key={h.id}>
                  <td><strong>{h.name}</strong></td>
                  <td>{h.apiary?.name}</td>
                  <td>{h.position || '—'}</td>
                  <td><span className={`badge ${h.active ? 'badge-success' : 'badge-danger'}`}>{h.active ? 'Ativa' : 'Inativa'}</span></td>
                  <td>{h.devices?.map(d => d.deviceId).join(', ') || '—'}</td>
                  <td>{h.readings?.[0] ? new Date(h.readings[0].timestamp).toLocaleString('pt-PT') : '—'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteHive(h.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hives.length === 0 && <p className="text-muted">Nenhuma colmeia registada.</p>}
      </div>

      {/* Devices */}
      <div className="card">
        <div className="card-header"><h2>Dispositivos</h2></div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Device ID</th>
                <th>Modelo</th>
                <th>Firmware</th>
                <th>Colmeia</th>
                <th>Última Leitura</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.deviceId}</strong></td>
                  <td>{d.model || '—'}</td>
                  <td>{d.firmwareVersion || '—'}</td>
                  <td>{d.hive?.name || 'Não associado'}</td>
                  <td>{d.readings?.[0] ? new Date(d.readings[0].timestamp).toLocaleString('pt-PT') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {devices.length === 0 && <p className="text-muted">Nenhum dispositivo registado.</p>}
      </div>

      {/* Modals */}
      {showApiaryModal && (
        <div className="modal-overlay" onClick={() => setShowApiaryModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Novo Apiário</h2>
            <form onSubmit={handleCreateApiary}>
              <div className="form-group">
                <label>Nome</label>
                <input name="name" required placeholder="Nome do apiário" />
              </div>
              <div className="form-group">
                <label>Localização</label>
                <input name="location" placeholder="Ex: Serra da Estrela, Covilhã" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowApiaryModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showHiveModal && (
        <div className="modal-overlay" onClick={() => setShowHiveModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Colmeia</h2>
            <form onSubmit={handleCreateHive}>
              <div className="form-group">
                <label>Nome</label>
                <input name="name" required placeholder="Nome da colmeia" />
              </div>
              <div className="form-group">
                <label>Apiário</label>
                <select name="apiaryId" required>
                  <option value="">Selecionar...</option>
                  {apiaries.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Posição</label>
                <input name="position" placeholder="Ex: Esquerda, Direita, Centro" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowHiveModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeviceModal && (
        <div className="modal-overlay" onClick={() => setShowDeviceModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Novo Dispositivo</h2>
            <form onSubmit={handleCreateDevice}>
              <div className="form-group">
                <label>Device ID</label>
                <input name="deviceId" required placeholder="Ex: ESP32-001" />
              </div>
              <div className="form-group">
                <label>Modelo</label>
                <input name="model" placeholder="Ex: ESP32-WROOM-32" />
              </div>
              <div className="form-group">
                <label>Colmeia</label>
                <select name="hiveId">
                  <option value="">Não associado</option>
                  {hives.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeviceModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
