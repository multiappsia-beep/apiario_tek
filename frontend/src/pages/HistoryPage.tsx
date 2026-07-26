import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { TelemetryReading, Hive } from '../types';

const METRICS = [
  { key: 'tempExtC', label: 'Temp. Externa (°C)', color: '#ef4444' },
  { key: 'humidityPct', label: 'Humidade (%)', color: '#3b82f6' },
  { key: 'pressureHpa', label: 'Pressão (hPa)', color: '#8b5cf6' },
  { key: 'tempNest1C', label: 'Temp. Ninho 1 (°C)', color: '#f97316' },
  { key: 'tempNest2C', label: 'Temp. Ninho 2 (°C)', color: '#eab308' },
  { key: 'weightG', label: 'Peso (g)', color: '#22c55e' },
  { key: 'batteryMv', label: 'Bateria (mV)', color: '#6b7280' },
];

export default function HistoryPage() {
  const [hives, setHives] = useState<Hive[]>([]);
  const [readings, setReadings] = useState<TelemetryReading[]>([]);
  const [selectedHive, setSelectedHive] = useState('');
  const [period, setPeriod] = useState('7d');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['tempExtC', 'humidityPct']);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHives();
  }, []);

  useEffect(() => {
    if (selectedHive) loadReadings();
  }, [selectedHive, period]);

  const loadHives = async () => {
    try {
      const res = await api.get('/hives');
      setHives(res.data.hives);
      if (res.data.hives.length > 0) setSelectedHive(res.data.hives[0].id);
    } catch (err) {
      console.error(err);
    }
  };

  const loadReadings = async () => {
    setLoading(true);
    try {
      const days = period === '24h' ? 1 : period === '7d' ? 7 : 30;
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const res = await api.get('/telemetry/readings', {
        params: { hiveId: selectedHive, startDate, limit: 200 },
      });
      setReadings(res.data.readings.reverse());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMetric = (key: string) => {
    setSelectedMetrics(prev =>
      prev.includes(key) ? prev.filter(m => m !== key) : [...prev, key]
    );
  };

  const chartData = readings.map(r => ({
    time: new Date(r.timestamp).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    ...Object.fromEntries(METRICS.map(m => [m.key, r[m.key as keyof TelemetryReading]])),
  }));

  return (
    <div>
      <div className="page-header">
        <h1>Histórico de Telemetria</h1>
      </div>

      <div className="filters">
        <select value={selectedHive} onChange={(e) => setSelectedHive(e.target.value)}>
          {hives.map(h => (
            <option key={h.id} value={h.id}>{h.name} ({h.apiary?.name})</option>
          ))}
        </select>
        <select value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="24h">Últimas 24h</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
        </select>
      </div>

      <div className="card mb-2">
        <div className="card-header">
          <h2>Métricas</h2>
        </div>
        <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
          {METRICS.map(m => (
            <button
              key={m.key}
              className={`btn btn-sm ${selectedMetrics.includes(m.key) ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => toggleMetric(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">A carregar dados...</div>
      ) : readings.length === 0 ? (
        <div className="card empty-state">
          <p>Sem dados para o período selecionado.</p>
          <p>Importe um ficheiro CSV ou selecione outro período.</p>
        </div>
      ) : (
        <div className="card">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Legend />
                {METRICS.filter(m => selectedMetrics.includes(m.key)).map(m => (
                  <Line
                    key={m.key}
                    type="monotone"
                    dataKey={m.key}
                    name={m.label}
                    stroke={m.color}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {readings.length > 0 && (
        <div className="card mt-2">
          <div className="card-header">
            <h2>Últimas Leituras</h2>
            <span className="text-sm text-muted">{readings.length} registos</span>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Data/Hora</th>
                  <th>Temp. Ext.</th>
                  <th>Humidade</th>
                  <th>Pressão</th>
                  <th>Ninho 1</th>
                  <th>Ninho 2</th>
                  <th>Peso</th>
                  <th>Bateria</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {readings.slice(-20).reverse().map(r => (
                  <tr key={r.id}>
                    <td>{new Date(r.timestamp).toLocaleString('pt-PT')}</td>
                    <td>{r.tempExtC.toFixed(1)}°C</td>
                    <td>{r.humidityPct.toFixed(0)}%</td>
                    <td>{r.pressureHpa.toFixed(0)} hPa</td>
                    <td>{r.tempNest1C.toFixed(1)}°C</td>
                    <td>{r.tempNest2C.toFixed(1)}°C</td>
                    <td>{r.weightG ? `${(r.weightG / 1000).toFixed(1)} kg` : '—'}</td>
                    <td>{r.batteryMv ? `${(r.batteryMv / 1000).toFixed(2)} V` : '—'}</td>
                    <td>
                      <span className={`badge ${r.statusFlags === 'OK' ? 'badge-success' : 'badge-warning'}`}>
                        {r.statusFlags}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
