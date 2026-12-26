import "./StatCard.css";

function StatCard({ label, value, accent = "default" }) {
  return (
    <div className={`stat-card stat-card-${accent}`}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

export default StatCard;
