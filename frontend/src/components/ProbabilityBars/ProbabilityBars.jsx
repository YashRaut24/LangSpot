import "./ProbabilityBars.css";

function ProbabilityBars({ probabilities = [] }) {
  return (
    <div className="prob-section">
      <h3 className="prob-title">Closest Matches</h3>
      <div className="prob-list">
        {probabilities.map((item, index) => (
          <div key={item.language} className="prob-row">
            <div className="prob-meta">
              <span className="prob-lang">{item.language}</span>
              <span className="prob-val">{item.probability.toFixed(2)}%</span>
            </div>
            <div className="prob-track">
              <div
                className={index === 0 ? "prob-fill top" : "prob-fill"}
                style={{ width: `${Math.max(item.probability, 1)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProbabilityBars;
