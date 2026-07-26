import { useState, useEffect, FormEvent } from 'react';
import api from '../services/api';
import { Alert, AlertRule } from '../types';

const OPERATOR_LABELS: Record<string, string> = {
  gt: '>', lt: '<', gte: '≥', lte: '≤', eq: '=',
};

const METRIC_LABELS: Record<string, string> = {
  temp_ext_c: 'Temp. Externa (°C)',
  humidity_pct: 'Humidade (%)',
  pressure_hpa: 'Pressão (hPa)',
  temp_nest1_c: 'Temp. Ninho 1 (°C)',
  temp_nest2_c: 'Temp. Ninho 2 (°C)',
  weight_g: 'Peso (g)',
  battery_mv: 'Bateria (mV)',
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [tab, setTab] = useState<'alerts' | 'rules'>('alerts');
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [alertsRes, rulesRes] = await Promise.all([
        api.get('/alerts'),
        api.get('/alert-rules'),
      ]);
      setAlerts(alertsRes.data.alerts);
      setRules(rulesRes.data.rules);
    } catch (err) { console.error(err); }
  };

  const handleAcknowledge = async (id: string) => {
    try {
      await api.patch(`/alerts/${id}/acknowledge`);
      loadData();
    } catch (err) { console.error(err); }
  };

  const handleCreateRule = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/alert-rules', {
        name: formData.get('name'),
        metric: formData.get('metric'),
        operator: formData.get('operator'),
        threshold: parseFloat(formData.get('threshold') as string),
      });
      setShowRuleModal(false);
      loadData();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  };

  const handleDeleteRule = async (id: string) => {
    if (!confirm('Eliminar esta regra?')) return;
    try {
      await api.delete(`/alert-rules/${id}`);
      loadData();
    } catch (err) { console.error(err); }
  };

  const handleToggleRule = async (rule: AlertRule) => {
    try {
      await api.put(`/alert-rules/${rule.id}`, { active: !rule.active });
      loadData();
    } catch (err) { console.error(err); }
  };

  const activeAlerts = alerts.filter(a => !a.acknowledged);
  const ackAlerts = alerts.filter(a => a.acknowledged);

  return (
    <div>
      <div className="page-header">
        <h1>Alertas</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowRuleModal(true)}>+ Nova Regra</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filters">
        <button className={`btn btn-sm ${tab === 'alerts' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('alerts')}>
          Alertas ({activeAlerts.length} ativos)
        </button>
        <button className={`btn btn-sm ${tab === 'rules' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab('rules')}>
          Regras ({rules.length})
        </button>
      </div>

      {tab === 'alerts' && (
        <div className="card">
          {alerts.length === 0 ? (
            <div className="empty-state"><p>Nenhum alerta registado.</p></div>
          ) : (
            <>
              {activeAlerts.length > 0 && (
                <>
                  <h3 className="mb-1">Ativos</h3>
                  <div className="table-container mb-2">
                    <table>
                      <thead>
                        <tr><th>Data</th><th>Colmeia</th><th>Mensagem</th><th>Valor</th><th>Ação</th></tr>
                      </thead>
                      <tbody>
                        {activeAlerts.map(a => (
                          <tr key={a.id}>
                            <td>{new Date(a.createdAt).toLocaleString('pt-PT')}</td>
                            <td>{a.hive?.name || '—'}</td>
                            <td>{a.message}</td>
                            <td><strong>{a.value}</strong></td>
                            <td>
                              <button className="btn btn-sm btn-secondary" onClick={() => handleAcknowledge(a.id)}>
                                Reconhecer
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
              {ackAlerts.length > 0 && (
                <>
                  <h3 className="mb-1">Reconhecidos</h3>
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr><th>Data</th><th>Colmeia</th><th>Mensagem</th><th>Reconhecido em</th></tr>
                      </thead>
                      <tbody>
                        {ackAlerts.map(a => (
                          <tr key={a.id} style={{ opacity: 0.6 }}>
                            <td>{new Date(a.createdAt).toLocaleString('pt-PT')}</td>
                            <td>{a.hive?.name || '—'}</td>
                            <td>{a.message}</td>
                            <td>{a.acknowledgedAt ? new Date(a.acknowledgedAt).toLocaleString('pt-PT') : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'rules' && (
        <div className="card">
          {rules.length === 0 ? (
            <div className="empty-state"><p>Nenhuma regra configurada.</p></div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr><th>Nome</th><th>Métrica</th><th>Condição</th><th>Estado</th><th>Ações</th></tr>
                </thead>
                <tbody>
                  {rules.map(r => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong></td>
                      <td>{METRIC_LABELS[r.metric] || r.metric}</td>
                      <td>{OPERATOR_LABELS[r.operator]} {r.threshold}</td>
                      <td>
                        <span className={`badge ${r.active ? 'badge-success' : 'badge-danger'}`}>
                          {r.active ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                      <td className="flex gap-1">
                        <button className="btn btn-sm btn-secondary" onClick={() => handleToggleRule(r)}>
                          {r.active ? 'Desativar' : 'Ativar'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeleteRule(r.id)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showRuleModal && (
        <div className="modal-overlay" onClick={() => setShowRuleModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Nova Regra de Alerta</h2>
            <form onSubmit={handleCreateRule}>
              <div className="form-group">
                <label>Nome</label>
                <input name="name" required placeholder="Ex: Temperatura alta" />
              </div>
              <div className="form-group">
                <label>Métrica</label>
                <select name="metric" required>
                  {Object.entries(METRIC_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Operador</label>
                <select name="operator" required>
                  <option value="gt">Maior que (&gt;)</option>
                  <option value="lt">Menor que (&lt;)</option>
                  <option value="gte">Maior ou igual (≥)</option>
                  <option value="lte">Menor ou igual (≤)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Limiar</label>
                <input name="threshold" type="number" step="any" required placeholder="Ex: 40" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRuleModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Criar Regra</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
