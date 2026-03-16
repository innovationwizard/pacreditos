import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import KpiCard from '../components/KpiCard';
import ProgressBar from '../components/ProgressBar';
import ChartTooltip from '../components/ChartTooltip';
import { fmtQ, fmtQCompact, fmtPct, fmtNum } from '../utils/format';
import { DATA, getProject, computeStats, getAllUnits } from '../utils/dataHelpers';

const PROJECT_NAMES = ['Benestare', 'Bosques Las Tapias', 'Boulevard 5'];

const COLORS = {
  VENDIDO: '#3AB893',
  RESERVADO: '#D4A84A',
  DISPONIBLE: '#4A9FD4',
};

const PROJECT_COLORS = {
  Benestare: '#C9A84C',
  'Bosques Las Tapias': '#4A9FD4',
  'Boulevard 5': '#3AB893',
};

const AXIS_TICK = { fill: '#8A9BB0', fontSize: 11 };
const GRID_PROPS = { strokeDasharray: '3 3', stroke: 'rgba(138,155,176,0.1)' };

const renderLegendText = (value) => (
  <span style={{ color: '#8A9BB0', fontSize: 12 }}>{value}</span>
);

function getProjectUnits(name) {
  const project = getProject(name);
  const units = [];
  for (const t of project.towers) {
    for (const u of t.units) {
      units.push({ ...u, projectName: project.name, towerName: t.name });
    }
  }
  return { project, units };
}

export default function CompareView() {
  const projectData = useMemo(() =>
    PROJECT_NAMES.map(name => {
      const { project, units } = getProjectUnits(name);
      const stats = computeStats(units);
      return { name, project, units, stats };
    }),
    []
  );

  // ─── Comparison table rows ───
  const tableRows = useMemo(() => {
    const rows = [
      {
        label: 'Total Unidades',
        values: projectData.map(d => d.stats.total),
        format: v => fmtNum(v),
        best: 'max',
      },
      {
        label: 'Torres',
        values: projectData.map(d => d.project.towers.length),
        format: v => v,
        best: 'max',
      },
      {
        label: 'Vendido',
        values: projectData.map(d => d.stats.vendido),
        format: (v, i) => `${v} (${fmtPct(projectData[i].stats.vendido / projectData[i].stats.total)})`,
        best: 'max',
      },
      {
        label: 'Reservado',
        values: projectData.map(d => d.stats.reservado),
        format: (v, i) => `${v} (${fmtPct(projectData[i].stats.reservado / projectData[i].stats.total)})`,
        best: 'max',
      },
      {
        label: 'Disponible',
        values: projectData.map(d => d.stats.disponible),
        format: (v, i) => `${v} (${fmtPct(projectData[i].stats.disponible / projectData[i].stats.total)})`,
        best: 'min',
      },
      {
        label: 'Tasa Absorción',
        values: projectData.map(d => d.stats.absorption),
        format: v => fmtPct(v),
        best: 'max',
      },
      {
        label: 'Valor Vendido',
        values: projectData.map(d => d.stats.valorVendido),
        format: v => fmtQ(v),
        best: 'max',
      },
      {
        label: 'Valor Total Inventario',
        values: projectData.map(d => d.stats.valorTotal),
        format: v => fmtQ(v),
        best: 'max',
      },
    ];

    return rows.map(row => {
      const bestIdx = row.best === 'max'
        ? row.values.indexOf(Math.max(...row.values))
        : row.values.indexOf(Math.min(...row.values));
      return { ...row, bestIdx };
    });
  }, [projectData]);

  // ─── Absorption chart data ───
  const absorptionData = useMemo(() =>
    projectData.map(({ name, stats }) => ({
      name,
      Vendido: stats.vendido,
      Reservado: stats.reservado,
      Disponible: stats.disponible,
    })),
    [projectData]
  );

  // ─── Financial chart data ───
  const financialData = useMemo(() =>
    projectData.map(({ name, stats }) => ({
      name,
      'Valor Vendido': stats.valorVendido,
      'Valor Reservado': stats.valorReservado,
      'Valor Disponible': stats.valorDisponible,
    })),
    [projectData]
  );

  // ─── Radar data ───
  const radarData = useMemo(() => {
    const maxValorVendido = Math.max(...projectData.map(d => d.stats.valorVendido));
    const maxTotal = Math.max(...projectData.map(d => d.stats.total));

    const dimensions = [
      'Absorción',
      'Vendido %',
      'Valor Vendido',
      'Total Unidades',
      'Disponibilidad Inversa',
    ];

    return dimensions.map(dim => {
      const entry = { dimension: dim };
      projectData.forEach(({ name, stats }) => {
        let val = 0;
        switch (dim) {
          case 'Absorción':
            val = stats.absorption * 100;
            break;
          case 'Vendido %':
            val = stats.total > 0 ? (stats.vendido / stats.total) * 100 : 0;
            break;
          case 'Valor Vendido':
            val = maxValorVendido > 0 ? (stats.valorVendido / maxValorVendido) * 100 : 0;
            break;
          case 'Total Unidades':
            val = maxTotal > 0 ? (stats.total / maxTotal) * 100 : 0;
            break;
          case 'Disponibilidad Inversa':
            val = stats.total > 0 ? 100 - (stats.disponible / stats.total) * 100 : 0;
            break;
        }
        entry[name] = Math.round(val * 10) / 10;
      });
      return entry;
    });
  }, [projectData]);

  return (
    <div>
      {/* ─── 1. Comparison Table ─── */}
      <div className="section">
        <div className="section-title">Comparativa de Proyectos</div>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Métrica</th>
                {PROJECT_NAMES.map(name => (
                  <th key={name} style={{ textAlign: 'right' }}>{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, ri) => (
                <tr
                  key={row.label}
                  style={ri % 2 === 1 ? { background: 'rgba(138,155,176,0.03)' } : {}}
                >
                  <td style={{ fontWeight: 500 }}>{row.label}</td>
                  {row.values.map((v, ci) => (
                    <td
                      key={ci}
                      style={{
                        textAlign: 'right',
                        fontFamily: "'DM Mono', monospace",
                        color: ci === row.bestIdx ? 'var(--gold)' : undefined,
                        fontWeight: ci === row.bestIdx ? 600 : 400,
                      }}
                    >
                      {row.format(v, ci)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── 2. Absorption Comparison Chart ─── */}
      <div className="section">
        <div className="section-title">Comparativa de Absorción</div>
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={absorptionData}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} />
              <Tooltip content={<ChartTooltip />} />
              <Legend formatter={renderLegendText} />
              <Bar dataKey="Vendido" fill={COLORS.VENDIDO} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Reservado" fill={COLORS.RESERVADO} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Disponible" fill={COLORS.DISPONIBLE} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── 3. Financial Comparison Chart ─── */}
      <div className="section">
        <div className="section-title">Comparativa Financiera</div>
        <div className="card">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={financialData}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} tickFormatter={(v) => fmtQCompact(v)} />
              <Tooltip content={<ChartTooltip isCurrency />} />
              <Legend formatter={renderLegendText} />
              <Bar dataKey="Valor Vendido" fill={COLORS.VENDIDO} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Valor Reservado" fill={COLORS.RESERVADO} radius={[4, 4, 0, 0]} />
              <Bar dataKey="Valor Disponible" fill={COLORS.DISPONIBLE} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── 4. Radar / Spider Chart ─── */}
      <div className="section">
        <div className="section-title">Perfil Comparativo (Radar)</div>
        <div className="card">
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="rgba(138,155,176,0.15)" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fill: '#8A9BB0', fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: '#8A9BB0', fontSize: 10 }}
              />
              <Radar
                name="Benestare"
                dataKey="Benestare"
                stroke="#C9A84C"
                fill="#C9A84C"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Radar
                name="Bosques Las Tapias"
                dataKey="Bosques Las Tapias"
                stroke="#4A9FD4"
                fill="#4A9FD4"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Radar
                name="Boulevard 5"
                dataKey="Boulevard 5"
                stroke="#3AB893"
                fill="#3AB893"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Legend formatter={renderLegendText} />
              <Tooltip
                contentStyle={{
                  background: 'var(--navy3)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
                itemStyle={{ color: 'var(--white2)' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
