import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import ProgressBar from '../components/ProgressBar';
import ChartTooltip from '../components/ChartTooltip';
import { getAllUnits, getProject, computeStats, getIncomeSourceMix } from '../utils/dataHelpers';
import { fmtQCompact, fmtPct, fmtQ } from '../utils/format';

const COLORS = {
  VENDIDO: '#3AB893',
  RESERVADO: '#D4A84A',
  DISPONIBLE: '#4A9FD4',
};

const PROJECT_NAMES = ['Benestare', 'Bosques Las Tapias', 'Boulevard 5'];

const AXIS_TICK = { fill: '#8A9BB0', fontSize: 11 };
const GRID_PROPS = { strokeDasharray: '3 3', stroke: 'rgba(138,155,176,0.1)' };

const renderLegendText = (value) => (
  <span style={{ color: '#8A9BB0', fontSize: 12 }}>{value}</span>
);

const INCOME_COLORS = [
  '#3AB893', '#D4A84A', '#4A9FD4', '#E05C5C', '#9B6FD4',
  '#D47A4A', '#4AD4C1', '#8A9BB0',
];

export default function PortfolioView() {
  const allUnits = useMemo(() => getAllUnits(), []);
  const globalStats = useMemo(() => computeStats(allUnits), [allUnits]);

  const projectData = useMemo(() =>
    PROJECT_NAMES.map(name => {
      const project = getProject(name);
      const units = [];
      for (const t of project.towers) {
        for (const u of t.units) {
          units.push({ ...u, projectName: project.name, towerName: t.name });
        }
      }
      const stats = computeStats(units);
      return { project, units, stats, name };
    }),
    []
  );

  /* Section 3 — Donut data */
  const statusPieData = useMemo(() => [
    { name: 'Vendido', value: globalStats.vendido },
    { name: 'Reservado', value: globalStats.reservado },
    { name: 'Disponible', value: globalStats.disponible },
  ], [globalStats]);

  /* Section 3 — Stacked bar data */
  const stackedBarData = useMemo(() =>
    projectData.map(({ name, stats }) => ({
      name,
      Vendido: stats.vendido,
      Reservado: stats.reservado,
      Disponible: stats.disponible,
    })),
    [projectData]
  );

  /* Section 4 — Inventory value per project */
  const inventoryData = useMemo(() =>
    projectData.map(({ name, stats }) => ({
      name,
      valor: stats.valorTotal,
    })),
    [projectData]
  );

  /* Section 4 — Income source mix */
  const incomeData = useMemo(() => getIncomeSourceMix(allUnits), [allUnits]);

  return (
    <div>
      {/* ─── 1. KPI Row ─── */}
      <div className="section">
        <div className="kpi-grid">
          <KpiCard
            label="Total Unidades"
            value={globalStats.total}
            sub="Across all projects"
          />
          <KpiCard
            label="Tasa de Absorción"
            value={fmtPct(globalStats.absorption)}
            color={COLORS.VENDIDO}
            sub={`${globalStats.vendido + globalStats.reservado} vendido + reservado`}
          />
          <KpiCard
            label="Valor Vendido"
            value={fmtQCompact(globalStats.valorVendido)}
            color="#C9A84C"
            sub="Unidades vendidas"
          />
          <KpiCard
            label="Unidades Disponibles"
            value={globalStats.disponible}
            color={COLORS.DISPONIBLE}
            sub={fmtPct(globalStats.disponible / globalStats.total) + ' del inventario'}
          />
        </div>
      </div>

      {/* ─── 2. Project Summary Cards ─── */}
      <div className="section">
        <div className="section-title">Resumen por Proyecto</div>
        <div className="grid-3">
          {projectData.map(({ project, stats, name }) => (
            <div className="card" key={name}>
              <h3 style={{ marginBottom: 4 }}>{name}</h3>
              <div style={{ fontSize: 12, color: 'var(--silver)', marginBottom: 12 }}>
                {project.towers.length} torres &middot; {stats.total} unidades
              </div>

              <ProgressBar
                vendido={stats.vendido}
                reservado={stats.reservado}
                disponible={stats.disponible}
                total={stats.total}
                height={8}
              />

              <div style={{ display: 'flex', gap: 12, marginTop: 10, fontSize: 13, fontFamily: "'DM Mono', monospace" }}>
                <span>V: <span style={{ color: COLORS.VENDIDO, fontWeight: 600 }}>{stats.vendido}</span></span>
                <span>R: <span style={{ color: COLORS.RESERVADO, fontWeight: 600 }}>{stats.reservado}</span></span>
                <span>D: <span style={{ color: COLORS.DISPONIBLE, fontWeight: 600 }}>{stats.disponible}</span></span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: 'var(--silver)' }}>
                <span>Absorción: <strong style={{ color: 'var(--white)' }}>{fmtPct(stats.absorption)}</strong></span>
                <span>Valor: <strong style={{ color: 'var(--gold)' }}>{fmtQCompact(stats.valorTotal)}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── 3. Charts Row ─── */}
      <div className="section">
        <div className="grid-2">
          {/* Donut — Distribución por Estado */}
          <div className="card">
            <div className="section-title">Distribución por Estado</div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  <Cell fill={COLORS.VENDIDO} />
                  <Cell fill={COLORS.RESERVADO} />
                  <Cell fill={COLORS.DISPONIBLE} />
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={renderLegendText} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Stacked Bar — Estado por Proyecto */}
          <div className="card">
            <div className="section-title">Estado por Proyecto</div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stackedBarData}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="name" tick={AXIS_TICK} />
                <YAxis tick={AXIS_TICK} />
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={renderLegendText} />
                <Bar dataKey="Vendido" stackId="a" fill={COLORS.VENDIDO} radius={[0, 0, 0, 0]} />
                <Bar dataKey="Reservado" stackId="a" fill={COLORS.RESERVADO} />
                <Bar dataKey="Disponible" stackId="a" fill={COLORS.DISPONIBLE} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── 4. Financial Summary Row ─── */}
      <div className="section">
        <div className="grid-2">
          {/* Horizontal Bar — Valor de Inventario por Proyecto */}
          <div className="card">
            <div className="section-title">Valor de Inventario por Proyecto</div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={inventoryData} layout="vertical">
                <CartesianGrid {...GRID_PROPS} />
                <XAxis
                  type="number"
                  tick={AXIS_TICK}
                  tickFormatter={(v) => fmtQCompact(v)}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={AXIS_TICK}
                  width={120}
                />
                <Tooltip content={<ChartTooltip isCurrency />} />
                <Bar dataKey="valor" name="Valor Total" fill="#C9A84C" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie — Distribución de Fuentes de Ingreso */}
          <div className="card">
            <div className="section-title">Distribución de Fuentes de Ingreso</div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={incomeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  nameKey="name"
                  paddingAngle={2}
                >
                  {incomeData.map((_, i) => (
                    <Cell key={i} fill={INCOME_COLORS[i % INCOME_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={renderLegendText} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
