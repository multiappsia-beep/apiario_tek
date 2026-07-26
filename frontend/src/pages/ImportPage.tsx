import { useState, useRef, DragEvent } from 'react';
import api from '../services/api';
import { ImportResult } from '../types';

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      setResult(null);
      setError('');
    } else {
      setError('Apenas ficheiros CSV são aceites');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setResult(null);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/telemetry/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data.results);
      setFile(null);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro ao importar ficheiro';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Importar CSV</h1>
      </div>

      <div className="card mb-2">
        <div
          className={`upload-zone ${dragOver ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <div style={{ fontSize: '2rem' }}>📁</div>
          {file ? (
            <p><strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)</p>
          ) : (
            <>
              <p><strong>Clique ou arraste</strong> um ficheiro CSV aqui</p>
              <p className="text-sm">Formato: device_id, timestamp, temp_ext_c, humidity_pct, pressure_hpa, temp_nest1_c, temp_nest2_c, weight_g, battery_mv, status_flags</p>
            </>
          )}
        </div>

        {file && (
          <div className="mt-2">
            <button className="btn btn-primary" onClick={handleUpload} disabled={uploading}>
              {uploading ? 'A importar...' : 'Importar Ficheiro'}
            </button>
            <button className="btn btn-secondary" onClick={() => setFile(null)} disabled={uploading} style={{ marginLeft: '0.5rem' }}>
              Cancelar
            </button>
          </div>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {result && (
        <div className="card">
          <div className="card-header">
            <h2>Resultado da Importação</h2>
          </div>
          <div className="grid grid-3 mb-2">
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--success)' }}>{result.imported}</div>
              <div className="stat-label">Importadas</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--warning)' }}>{result.duplicated}</div>
              <div className="stat-label">Duplicadas</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--danger)' }}>{result.errors.length}</div>
              <div className="stat-label">Erros</div>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div>
              <h3 className="mb-1">Erros encontrados:</h3>
              <div className="alert alert-error">
                {result.errors.map((err, i) => (
                  <div key={i}>{err}</div>
                ))}
              </div>
            </div>
          )}

          {result.imported > 0 && result.errors.length === 0 && (
            <div className="alert alert-success">
              Importação concluída com sucesso! {result.imported} leituras importadas.
            </div>
          )}
        </div>
      )}

      <div className="card mt-2">
        <div className="card-header">
          <h2>Formato Esperado</h2>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Coluna</th>
                <th>Tipo</th>
                <th>Unidade</th>
                <th>Obrigatório</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>1</td><td>device_id</td><td>string</td><td>—</td><td>Sim</td></tr>
              <tr><td>2</td><td>timestamp</td><td>datetime</td><td>ISO 8601 UTC</td><td>Sim</td></tr>
              <tr><td>3</td><td>temp_ext_c</td><td>float</td><td>°C</td><td>Sim</td></tr>
              <tr><td>4</td><td>humidity_pct</td><td>float</td><td>%</td><td>Sim</td></tr>
              <tr><td>5</td><td>pressure_hpa</td><td>float</td><td>hPa</td><td>Sim</td></tr>
              <tr><td>6</td><td>temp_nest1_c</td><td>float</td><td>°C</td><td>Sim</td></tr>
              <tr><td>7</td><td>temp_nest2_c</td><td>float</td><td>°C</td><td>Sim</td></tr>
              <tr><td>8</td><td>weight_g</td><td>integer</td><td>g</td><td>Não</td></tr>
              <tr><td>9</td><td>battery_mv</td><td>integer</td><td>mV</td><td>Não</td></tr>
              <tr><td>10</td><td>status_flags</td><td>string</td><td>—</td><td>Sim</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
