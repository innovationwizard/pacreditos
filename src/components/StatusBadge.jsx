export default function StatusBadge({ status }) {
  const cls = status === 'VENDIDO' ? 'badge-vendido'
    : status === 'RESERVADO' ? 'badge-reservado'
    : 'badge-disponible';
  return <span className={`badge ${cls}`}>{status}</span>;
}
