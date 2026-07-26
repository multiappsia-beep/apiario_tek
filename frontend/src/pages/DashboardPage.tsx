import { useState, useEffect } from 'react';
import api from '../services/api';
import { Hive } from '../types';

export default function DashboardPage() {
  const [hives, setHives] = useState<Hive[]>([]);
  const [activeAlerts, setActiveAlerts] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await api.get('/telemetry/dashboard');
      setHives(res.data.hives);
      setActiveAlerts(res.data.activeAlerts);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">A carregar dashboard...</div>;

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'há minutos';
    if (hours < 24) return `há ${hours}h`;
    const days = Math.floor(hours / 24);
    return `há ${days}d`;
  };

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="grid grid-4 mb-2">
        <div className="card stat-card">
          <div className="stat-value">{hives.length}</div>
          <div className="stat-label">Colmeias Ativas</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{activeAlerts}</div>
          <div className="stat-label">Alertas Ativos</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">
            {hives.filter(h => h.readings && h.readings.length > 0).length}
          </div>
          <div className="stat-label">Com Dados</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">
            {hives.reduce((acc, h) => acc + (h.devices?.length || 0), 0)}
          </div>
          <div className="stat-label">Dispositivos</div>
        </div>
      </div>

      <h2 className="mb-1">Estado das Colmeias</h2>
      <div className="grid grid-2">
        {hives.map((hive) => {
          const reading = hive.readings?.[0];
          return (
            <div className="card" key={hive.id}>
              <div className="card-header">
                <h2>{hive.name}</h2>
                <span className={`badge ${hive.active ? 'badge-success' : 'badge-danger'}`}>
                  {hive.active ? 'Ativa' : 'Inativa'}
                </span>
              </div>
              <p className="text-sm text-muted mb-1">{hive.apiary?.name} · {hive.position}</p>
              {reading ? (
                <div className="grid grid-3 mt-1">
                  <div>
                    <div className="text-sm text-muted">Temp. Externa</div>
                    <strong>{reading.tempExtC.toFixed(1)}°C</strong>
                  </div>
                  <div>
                    <div className="text-sm text-muted">Humidade</div>
                    <strong>{reading.humidityPct.toFixed(0)}%</strong>
                  </div>
                  <div>
                    <div className="text-sm text-muted">Temp. Ninho</div>
                    <strong>{reading.tempNest1C.toFixed(1)}°C</strong>
                  </div>
                  <div>
                    <div className="text-sm text-muted">Peso</div>
                    <strong>{reading.weightG ? `${(reading.weightG / 1000).toFixed(1)} kg` : '—'}</strong>
                  </div>
                  <div>
                    <div className="text-sm text-muted">Bateria</div>
                    <strong>{reading.batteryMv ? `${(reading.batteryMv / 1000).toFixed(2)} V` : '—'}</strong>
                  </div>
                  <div>
                    <div className="text-sm text-muted">Última leitura</div>
                    <strong>{formatTimeAgo(reading.timestamp)}</strong>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <p>Sem leituras registadas</p>
                </div>
              )}
              {reading && reading.statusFlags !== 'OK' && (
                <div className="alert alert-info mt-1">
                  Estado: {reading.statusFlags}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {hives.length === 0 && (
        <div className="card empty-state">
          <p>Ainda não tem colmeias registadas.</p>
          <p>Comece por criar um apiário e adicionar colmeias.</p>
        </div>
      )}
    </div>
  );
}
