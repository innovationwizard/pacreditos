import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import ChartTooltip from '../components/ChartTooltip';
import { fmtQ, fmtQCompact, fmtPct, fmtNum } from '../utils/format';
import {
  getProject, computeStats, getStatusByLevel,
  getModelStats, getVendorStats, getIncomeSourceMix,
} from '../utils/dataHelpers';

const COLORS = {
  VENDIDO: '#3AB893',
  RESERVADO: '#D4A84A',
  DISPONIBLE: '#4A9FD4',
};

const AXIS_TICK = { fill: '#8A9BB0', fontSize: 11 };
const GRID_PROPS = { strokeDasharray: '3 3', stroke: 'rgba(138,155,176,0.1)' };
const CHART_HEIGHT = 280;

const selectStyle = {
  background: 'var(--navy3)',
  border: '1px solid var(--border2)',
  color: 'var(--white)',
  padding: '6px 10px',
  borderRadius: 8,
  fontFamily: 'DM Sans',
  fontSize: 12,
};

export default function ProjectView({ projectName }) {
  const [filterTower, setFilterTower] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortCol, setSortCol] = useState('apt');
  const [sortDir, setSortDir] = useState('asc');

  const project = useMemo(() => getProject(projectName), [projectName]);

  // All units for this project with towerName attached
  const allUnits = useMemo(() => {
    if (!project) return [];
    return project.towers.flatMap(t =>
      t.units.map(u => ({ ...u, towerName: t.name }))
    );
  }, [project]);

  // Project-level stats
  const stats = useMemo(() => computeStats(allUnits), [allUnits]);

  // Per-tower stats
  const towerStats = useMemo(() => {
    if (!project) return [];
    return project.towers.map(t => {
      const tUnits = t.units.map(u => ({ ...u, towerName: t.name }));
      const s = computeStats(tUnits);
      return { name: t.name, dataAsOf: t.dataAsOf, ...s };
    });
  }, [project]);

  // Chart data
  const levelData = useMemo(() => getStatusByLevel(allUnits), [allUnits]);
  const modelData = useMemo(() => getModelStats(allUnits), [allUnits]);
  const vendorData = useMemo(() => getVendorStats(allUnits).slice(0, 10), [allUnits]);

  // Filtered & sorted units for the table
  const filteredUnits = useMemo(() => {
    let list = allUnits;
    if (filterTower !== 'ALL') list = list.filter(u => u.towerName === filterTower);
    if (filterStatus !== 'ALL') list = list.filter(u => u.status === filterStatus);

    list = [...list].sort((a, b) => {
      let aVal = a[sortCol];
      let bVal = b[sortCol];

      // Numeric columns
      if (['level', 'area', 'bedrooms', 'precioTotal', 'enganche', 'financiamiento'].includes(sortCol)) {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else {
        aVal = String(aVal || '').toLowerCase();
        bVal = String(bVal || '').toLowerCase();
      }

      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [allUnits, filterTower, filterStatus, sortCol, sortDir]);

  const towerNames = useMemo(() => {
    if (!project) return [];
    return project.towers.map(t => t.name);
  }, [project]);

  if (!project) {
    return <div style={{ padding: 40, color: 'var(--silver)' }}>Proyecto no encontrado.</div>;
  }

  function handleSort(col) {
    if (sortCol === col) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  }

  function sortIndicator(col) {
    if (sortCol !== col) return '';
    return sortDir === 'asc' ? ' ▲' : ' ▼';
  }

  const gridCols = towerStats.length <= 2 ? 2 : 3;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* ── 1. Project Header ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: 'var(--white)' }}>
            {project.name}
          </h1>
          {project.deliveryDate && (
            <span style={{ color: 'var(--silver)', fontSize: 13 }}>
              Entrega: {project.deliveryDate}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {towerStats.map(t => (
            <span
              key={t.name}
              style={{
                background: 'var(--navy3)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '4px 12px',
                fontSize: 12,
                color: 'var(--white2)',
              }}
            >
              {t.name} — {t.total} uds
            </span>
          ))}
        </div>
      </div>

      {/* ── 2. KPI Row ── */}
      <div className="grid-3" style={{ gap: 12 }}>
        <KpiCard label="Total Unidades" value={fmtNum(stats.total)} />
        <KpiCard label="Vendido" value={fmtNum(stats.vendido)} color={COLORS.VENDIDO} />
        <KpiCard label="Reservado" value={fmtNum(stats.reservado)} color={COLORS.RESERVADO} />
        <KpiCard label="Disponible" value={fmtNum(stats.disponible)} color={COLORS.DISPONIBLE} />
        <KpiCard label="Tasa de Absorción" value={fmtPct(stats.absorption)} />
        <KpiCard label="Valor Vendido" value={fmtQCompact(stats.valorVendido)} color={COLORS.VENDIDO} />
      </div>

      {/* ── 3. Per-Tower Breakdown ── */}
      <div className={`grid-${gridCols}`} style={{ gap: 14 }}>
        {towerStats.map(t => (
          <div key={t.name} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--white)' }}>{t.name}</span>
              {t.dataAsOf && (
                <span style={{ fontSize: 11, color: 'var(--silver)' }}>al {t.dataAsOf}</span>
              )}
            </div>
            <ProgressBar vendido={t.vendido} reservado={t.reservado} disponible={t.disponible} total={t.total} />
            <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 12, color: 'var(--white2)' }}>
              <span style={{ color: COLORS.VENDIDO }}>V: {t.vendido}</span>
              <span style={{ color: COLORS.RESERVADO }}>R: {t.reservado}</span>
              <span style={{ color: COLORS.DISPONIBLE }}>D: {t.disponible}</span>
            </div>
            <div style={{ marginTop: 6, fontSize: 12, color: 'var(--silver)' }}>
              Valor total: {fmtQCompact(t.valorTotal)}
            </div>
          </div>
        ))}
      </div>

      {/* ── 4. Charts Row ── */}
      <div className="grid-2" style={{ gap: 14 }}>
        {/* Absorción por Nivel */}
        <div className="card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: 'var(--white)' }}>
            Absorción por Nivel
          </h3>
          <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart data={levelData}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="level" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Vendido" stackId="s" fill={COLORS.VENDIDO} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Reservado" stackId="s" fill={COLORS.RESERVADO} />
              <Bar dataKey="Disponible" stackId="s" fill={COLORS.DISPONIBLE} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución por Modelo */}
        <div className="card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: 'var(--white)' }}>
            Distribución por Modelo
          </h3>
          <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart data={modelData}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="model" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="vendido" name="Vendido" fill={COLORS.VENDIDO} />
              <Bar dataKey="reservado" name="Reservado" fill={COLORS.RESERVADO} />
              <Bar dataKey="disponible" name="Disponible" fill={COLORS.DISPONIBLE} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── 5. Unit Inventory Table ── */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: 'var(--white)' }}>
          Inventario de Unidades
        </h3>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
          <select
            value={filterTower}
            onChange={e => setFilterTower(e.target.value)}
            style={selectStyle}
          >
            <option value="ALL">Todas las Torres</option>
            {towerNames.map(n => <option key={n} value={n}>{n}</option>)}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            style={selectStyle}
          >
            <option value="ALL">Todos los Estados</option>
            <option value="VENDIDO">Vendido</option>
            <option value="RESERVADO">Reservado</option>
            <option value="DISPONIBLE">Disponible</option>
          </select>

          <span style={{ fontSize: 12, color: 'var(--silver)', marginLeft: 'auto' }}>
            Mostrando {filteredUnits.length} de {allUnits.length} unidades
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {[
                  { key: 'apt', label: 'Apto' },
                  { key: 'towerName', label: 'Torre' },
                  { key: 'model', label: 'Modelo' },
                  { key: 'level', label: 'Nivel' },
                  { key: 'area', label: 'Área (m²)' },
                  { key: 'bedrooms', label: 'Hab.' },
                  { key: 'status', label: 'Estado' },
                  { key: 'vendor', label: 'Vendedor' },
                  { key: 'client', label: 'Cliente' },
                  { key: 'precioTotal', label: 'Precio Total', align: 'right' },
                  { key: 'enganche', label: 'Enganche', align: 'right' },
                  { key: 'financiamiento', label: 'Financiamiento', align: 'right' },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    style={{
                      cursor: 'pointer',
                      textAlign: col.align || 'left',
                      whiteSpace: 'nowrap',
                      userSelect: 'none',
                    }}
                  >
                    {col.label}{sortIndicator(col.key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredUnits.map((u, i) => (
                <tr key={`${u.towerName}-${u.apt}-${i}`}>
                  <td>{u.apt}</td>
                  <td>{u.towerName}</td>
                  <td>{u.model}</td>
                  <td>{u.level}</td>
                  <td>{u.area ?? '—'}</td>
                  <td>{u.bedrooms ?? '—'}</td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>{u.vendor || '—'}</td>
                  <td title={u.client || ''}>
                    {u.client ? (u.client.length > 25 ? u.client.slice(0, 25) + '…' : u.client) : '—'}
                  </td>
                  <td className="num">{fmtQ(u.precioTotal)}</td>
                  <td className="num">{fmtQ(u.enganche)}</td>
                  <td className="num">{fmtQ(u.financiamiento)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 6. Vendor Performance ── */}
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: 'var(--white)' }}>
          Rendimiento de Vendedores (Top 10)
        </h3>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={vendorData} layout="vertical" margin={{ left: 100 }}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis type="number" tick={AXIS_TICK} allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={AXIS_TICK}
              width={95}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="vendido" name="Vendido" fill={COLORS.VENDIDO} stackId="v" />
            <Bar dataKey="reservado" name="Reservado" fill={COLORS.RESERVADO} stackId="v" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
