export default function StatBar({ label, value, total }) {
  const width = total === 0 ? 0 : Math.round((value / total) * 100);

  return (
    <div className="stat-bar">
      <span className="stat-label">{label}</span>
      <div className="stat-track">
        <div className="stat-fill" style={{ width: `${width}%` }} />
      </div>
      <span className="stat-value">{value}</span>
    </div>
  );
}