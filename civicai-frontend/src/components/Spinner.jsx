import './Spinner.css';

export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status" aria-label={label}>
      <div className="spinner" />
      <p className="spinner-label">{label}</p>
    </div>
  );
}
