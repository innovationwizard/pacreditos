import { fmtQ, fmtNum } from '../utils/format';

export default function ChartTooltip({ active, payload, label, isCurrency = false }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--navy3)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 12,
      boxShadow: 'var(--shadow)',
    }}>
      <div style={{ color: 'var(--silver)', marginBottom: 6, fontSize: 11 }}>{label}</div>
      {payload.map((entry, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <div style={{ width: 8, height: 8, borderRadius: 2, background: entry.color }} />
          <span style={{ color: 'var(--white2)' }}>{entry.name}:</span>
          <span style={{ color: 'var(--white)', fontFamily: "'DM Mono', monospace", fontWeight: 500 }}>
            {isCurrency ? fmtQ(entry.value) : fmtNum(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
