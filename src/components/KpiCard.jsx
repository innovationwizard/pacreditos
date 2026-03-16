export default function KpiCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="kpi-card" style={color ? { borderLeft: `3px solid ${color}` } : {}}>
      <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {Icon && <Icon size={13} />}
        {label}
      </div>
      <div className="kpi-value" style={color ? { color } : {}}>{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}
