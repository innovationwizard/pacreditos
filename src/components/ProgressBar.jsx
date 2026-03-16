export default function ProgressBar({ vendido, reservado, disponible, total, height = 6 }) {
  if (!total) return null;
  const pV = (vendido / total) * 100;
  const pR = (reservado / total) * 100;
  const pD = (disponible / total) * 100;
  return (
    <div className="progress-bar" style={{ height }}>
      <div className="segment" style={{ width: `${pV}%`, background: 'var(--green)' }} title={`Vendido: ${vendido}`} />
      <div className="segment" style={{ width: `${pR}%`, background: 'var(--amber)' }} title={`Reservado: ${reservado}`} />
      <div className="segment" style={{ width: `${pD}%`, background: 'var(--blue)' }} title={`Disponible: ${disponible}`} />
    </div>
  );
}
