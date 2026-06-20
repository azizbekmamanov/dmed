export default function Spinner({ full = false, label }) {
  return (
    <div className={`spinner-wrap ${full ? 'full' : ''}`}>
      <div className="spinner" />
      {label && <div className="muted">{label}</div>}
    </div>
  );
}
