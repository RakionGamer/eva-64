// frontend/src/components/ui/TeacherDashboard.jsx
import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Users,
  GraduationCap,
  Award,
  AlertTriangle,
  RefreshCw,
  Search,
  Database,
  Star,
  CheckCircle,
  Clock
} from 'lucide-react';

export function TeacherDashboard() {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dbEngine, setDbEngine] = useState('MySQL 8.0 Relational Engine');

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await api.getMetricasDocente();
      if (res && res.data) {
        setMetrics(res.data);
        if (res.motorBD) setDbEngine(res.motorBD);
      }
    } catch (e) {
      console.warn('Cargando métricas desde caché local...', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const filteredMetrics = metrics.filter((m) =>
    m.estudiante?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.identificador_academico?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAlumnos = metrics.length;
  const promedioGeneralEnsamble = totalAlumnos
    ? (metrics.reduce((acc, m) => acc + Number(m.promedio_puntaje_ensamble || 0), 0) / totalAlumnos).toFixed(1)
    : '0.0';
  const totalErroresRegistrados = metrics.reduce((acc, m) => acc + Number(m.total_errores_ensamble || 0), 0);

  return (
    <div className="teacher-container">
      {/* Encabezado y KPIs Globales */}
      <div className="teacher-header">
        <div>
          <h1 className="teacher-title">Panel de Supervisión y Analíticas Docente</h1>
          <p className="teacher-subtitle">
            Monitoreo en tiempo real del desempeño de los estudiantes en simulaciones de 64 bits sin dependencia de laboratorio físico
          </p>
        </div>

        <div className="db-status-pill">
          <Database size={16} className="text-emerald-400" />
          <span>{dbEngine}</span>
          <button className="btn-refresh" onClick={fetchMetrics} title="Actualizar datos">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Tarjetas de Métricas Clave (KPIs) */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrapper bg-blue-500/10 text-cyan-400">
            <Users size={24} />
          </div>
          <div>
            <div className="kpi-value">{totalAlumnos}</div>
            <div className="kpi-label">Estudiantes Monitoreados</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper bg-emerald-500/10 text-emerald-400">
            <Award size={24} />
          </div>
          <div>
            <div className="kpi-value">{promedioGeneralEnsamble} <span className="text-sm font-normal text-slate-400">/ 100</span></div>
            <div className="kpi-label">Promedio General Ensamble</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper bg-amber-500/10 text-amber-400">
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="kpi-value">{totalErroresRegistrados}</div>
            <div className="kpi-label">Errores Mecánicos Detectados</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper bg-purple-500/10 text-purple-400">
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="kpi-value">100%</div>
            <div className="kpi-label">Entorno Riesgo Cero Activo</div>
          </div>
        </div>
      </div>

      {/* Barra de Filtro y Búsqueda */}
      <div className="search-bar-row">
        <div className="search-input-box">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre de alumno o matrícula/RUT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabla Relacional de Rendimiento Individual */}
      <div className="table-wrapper">
        <table className="teacher-table">
          <thead>
            <tr>
              <th>Matrícula / ID</th>
              <th>Estudiante</th>
              <th>Email Institucional</th>
              <th className="text-center">Ensambles OK</th>
              <th className="text-center">Puntaje Ensamble</th>
              <th className="text-center">Estrellas</th>
              <th className="text-center">Errores Snap</th>
              <th className="text-center">Diagnósticos OK</th>
              <th className="text-center">Puntaje Diag.</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-slate-400">
                  <RefreshCw className="animate-spin inline-block mr-2" size={18} />
                  Consultando base de datos MySQL...
                </td>
              </tr>
            ) : filteredMetrics.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-slate-400">
                  No se encontraron registros de estudiantes.
                </td>
              </tr>
            ) : (
              filteredMetrics.map((row) => (
                <tr key={row.usuario_id}>
                  <td className="font-mono text-cyan-400">{row.identificador_academico}</td>
                  <td className="font-semibold text-slate-200">{row.estudiante}</td>
                  <td className="text-slate-400 text-sm">{row.email}</td>
                  <td className="text-center">
                    <span className="badge-count">{row.sesiones_ensamble_completadas}</span>
                  </td>
                  <td className="text-center font-bold text-emerald-400">
                    {row.promedio_puntaje_ensamble} pts
                  </td>
                  <td className="text-center">
                    <div className="stars-mini">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          className={s <= Math.round(row.promedio_estrellas_ensamble) ? 'star-filled' : 'star-empty'}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="text-center">
                    <span className={row.total_errores_ensamble > 2 ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                      {row.total_errores_ensamble}
                    </span>
                  </td>
                  <td className="text-center">
                    <span className="badge-count bg-purple-500/20 text-purple-300">
                      {row.sesiones_diagnostico_completadas}
                    </span>
                  </td>
                  <td className="text-center font-bold text-cyan-400">
                    {row.promedio_puntaje_diag} pts
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Nota Pedagógica para la Tesis */}
      <div className="thesis-pedagogical-footer">
        <div className="footer-title">
          <CheckCircle size={18} className="text-emerald-400" />
          <span>Aporte Pedagógico a la Enseñanza de Arquitecturas de 64 Bits</span>
        </div>
        <p>
          El sistema EVA 64 cuantifica la competencia procedimental en el ensamble y la capacidad deductiva ante fallas de hardware reales (bucle de reinicio, paridad de memoria, código de pitidos POST). Esta telemetría permite al facilitador docente identificar cuellos de botella formativos antes de exponer al alumno a equipo físico de alto costo.
        </p>
      </div>
    </div>
  );
}
