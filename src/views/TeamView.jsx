import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import ChartTooltip from '../components/ChartTooltip';
import KpiCard from '../components/KpiCard';
import StatusBadge from '../components/StatusBadge';
import { fmtQ, fmtQCompact, fmtNum } from '../utils/format';
import { getAllUnits, getVendorStats } from '../utils/dataHelpers';

const PROJECT_NAMES = ['Benestare', 'Bosques Las Tapias', 'Boulevard 5'];

const COLORS = {
  VENDIDO: '#3AB893',
  RESERVADO: '#D4A84A',
  DISPONIBLE: '#4A9FD4',
};

const PIE_COLORS = [
  '#C9A84C', '#3AB893', '#4A9FD4', '#E05C5C', '#9B6FD4',
  '#D47A4A', '#4AD4C1', '#8A9BB0', '#D4A84A',
];

const AXIS_TICK = { fill: '#8A9BB0', fontSize: 11 };
const GRID_PROPS = { strokeDasharray: '3 3', stroke: 'rgba(138,155,176,0.1)' };

const renderLegendText = (value) => (
  <span style={{ color: '#8A9BB0', fontSize: 12 }}>{value}</span>
);

export default function TeamView() {
  const [projectFilter, setProjectFilter] = useState('ALL');

  const allUnits = useMemo(() => getAllUnits(), []);

  const filteredUnits = useMemo(() => {
    if (projectFilter === 'ALL') return allUnits;
    return allUnits.filter(u => u.projectName === projectFilter);
  }, [allUnits, projectFilter]);

  const vendorStats = useMemo(() => getVendorStats(filteredUnits), [filteredUnits]);

  // ─── KPIs ───
  const kpis = useMemo(() => {
    const totalVendedores = vendorStats.length;
    const totalUnidades = vendorStats.reduce((s, v) => s + v.total, 0);
    const promedio = totalVendedores > 0 ? (totalUnidades / totalVendedores).toFixed(1) : 0;
    const top = vendorStats.length > 0 ? vendorStats[0] : null;
    return { totalVendedores, totalUnidades, promedio, top };
  }, [vendorStats]);

  // ─── Top 15 for horizontal bar ───
  const top15Data = useMemo(() =>
    vendorStats.slice(0, 15).map(v => ({
      name: v.name.length > 20 ? v.name.slice(0, 18) + '...' : v.name,
      fullName: v.name,
      Vendido: v.vendido,
      Reservado: v.reservado,
      Disponible: v.disponible,
    })),
    [vendorStats]
  );

  // ─── Pie chart data (top 8 + Otros) ───
  const pieData = useMemo(() => {
    const top8 = vendorStats.slice(0, 8).map(v => ({
      name: v.name.length > 18 ? v.name.slice(0, 16) + '...' : v.name,
      value: v.total,
    }));
    const rest = vendorStats.slice(8);
    if (rest.length > 0) {
      top8.push({
        name: 'Otros',
        value: rest.reduce((s, v) => s + v.total, 0),
      });
    }
    return top8;
  }, [vendorStats]);

  // ─── Vendor performance by project (top 5 per project) ───
  const vendorByProject = useMemo(() => {
    const allU = getAllUnits();
    return PROJECT_NAMES.map(pName => {
      const projectUnits = allU.filter(u => u.projectName === pName);
      const stats = getVendorStats(projectUnits);
      return {
        project: pName,
        vendors: stats.slice(0, 5),
      };
    });
  }, []);

  const vendorByProjectChartData = useMemo(() => {
    // Collect all unique vendor names across top 5 per project
    const allNames = new Set();
    vendorByProject.forEach(p => p.vendors.forEach(v => allNames.add(v.name)));

    return PROJECT_NAMES.map(pName => {
      const pData = vendorByProject.find(p => p.project === pName);
      const entry = { project: pName };
      if (pData) {
        pData.vendors.forEach(v => {
          entry[v.name] = v.total;
        });
      }
      return entry;
    });
  }, [vendorByProject]);

  const topVendorNames = useMemo(() => {
    const names = new Set();
    vendorByProject.forEach(p => p.vendors.forEach(v => names.add(v.name)));
    return [...names];
  }, [vendorByProject]);

  const vendorBarColors = useMemo(() => {
    const colors = {};
    topVendorNames.forEach((name, i) => {
      colors[name] = PIE_COLORS[i % PIE_COLORS.length];
    });
    return colors;
  }, [topVendorNames]);

  return (
    <div>
      {/* ─── 1. KPI Row ─── */}
      <div className="section">
        <div className="kpi-grid">
          <KpiCard
            label="Total Vendedores"
            value={kpis.totalVendedores}
            sub={projectFilter === 'ALL' ? 'Todos los proyectos' : projectFilter}
          />
          <KpiCard
            label="Promedio Unidades/Vendedor"
            value={kpis.promedio}
            color="#4A9FD4"
            sub="Unidades gestionadas"
          />
          <KpiCard
            label="Top Vendedor"
            value={kpis.top ? kpis.top.name : 'N/A'}
            color="#C9A84C"
            sub={kpis.top ? `${kpis.top.total} unidades` : ''}
          />
          <KpiCard
            label="Total Unidades Gestionadas"
            value={fmtNum(kpis.totalUnidades)}
            color="#3AB893"
            sub="Por vendedores activos"
          />
        </div>
      </div>

      {/* ─── 2. Vendor Leaderboard ─── */}
      <div className="section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Ranking de Vendedores</div>
          <select
            value={projectFilter}
            onChange={e => setProjectFilter(e.target.value)}
            style={{
              background: 'var(--navy3)',
              color: 'var(--white)',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '6px 12px',
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            <option value="ALL">Todos los Proyectos</option>
            {PROJECT_NAMES.map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'center', width: 40 }}>#</th>
                <th style={{ textAlign: 'left' }}>Vendedor</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th style={{ textAlign: 'right' }}>Vendido</th>
                <th style={{ textAlign: 'right' }}>Reservado</th>
                <th style={{ textAlign: 'right' }}>Disponible</th>
                <th style={{ textAlign: 'right' }}>Valor Vendido</th>
                <th style={{ textAlign: 'left' }}>Proyectos</th>
              </tr>
            </thead>
            <tbody>
              {vendorStats.map((v, i) => (
                <tr
                  key={v.name}
                  style={{
                    borderLeft: i < 3 ? '3px solid var(--gold)' : '3px solid transparent',
                    background: i % 2 === 1 ? 'rgba(138,155,176,0.03)' : undefined,
                  }}
                >
                  <td style={{ textAlign: 'center', fontWeight: 600, color: i < 3 ? 'var(--gold)' : 'var(--silver)' }}>
                    {i + 1}
                  </td>
                  <td style={{ fontWeight: 500 }}>{v.name}</td>
                  <td style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", fontWeight: 600 }}>
                    {v.total}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", color: COLORS.VENDIDO }}>
                    {v.vendido}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", color: COLORS.RESERVADO }}>
                    {v.reservado}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace", color: COLORS.DISPONIBLE }}>
                    {v.disponible}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: "'DM Mono', monospace" }}>
                    {fmtQ(v.valorVendido)}
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--silver)' }}>
                    {v.projects.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── 3. Charts Row ─── */}
      <div className="section">
        <div className="grid-2">
          {/* Left: Top 15 Horizontal Bar */}
          <div className="card">
            <div className="section-title">Top 15 Vendedores por Unidades</div>
            <ResponsiveContainer width="100%" height={450}>
              <BarChart data={top15Data} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis type="number" tick={AXIS_TICK} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={AXIS_TICK}
                  width={140}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={renderLegendText} />
                <Bar dataKey="Vendido" stackId="a" fill={COLORS.VENDIDO} />
                <Bar dataKey="Reservado" stackId="a" fill={COLORS.RESERVADO} />
                <Bar dataKey="Disponible" stackId="a" fill={COLORS.DISPONIBLE} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Right: Pie Distribution */}
          <div className="card">
            <div className="section-title">Distribución de Unidades por Vendedor</div>
            <ResponsiveContainer width="100%" height={450}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={140}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={2}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={renderLegendText} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── 4. Vendor Performance by Project ─── */}
      <div className="section">
        <div className="section-title">Top Vendedores por Proyecto</div>
        <div className="card">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={vendorByProjectChartData}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="project" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} />
              <Tooltip content={<ChartTooltip />} />
              <Legend formatter={renderLegendText} />
              {topVendorNames.map((name) => (
                <Bar
                  key={name}
                  dataKey={name}
                  fill={vendorBarColors[name]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
