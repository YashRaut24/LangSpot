import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchStats, getFeedbackExportUrl } from "../../services/api";
import StatCard from "../../components/StatCard/StatCard";
import Loader from "../../components/Loader/Loader";
import "./StatsPage.css";

function StatsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchStats();
        setStats(data);
      } catch {
        setError("Could not load your insights right now. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) return <Loader message="Gathering your insights..." />;

  if (error) {
    return <div className="stats-error">{error}</div>;
  }

  const breakdown = stats?.languageBreakdown || [];
  const maxCount = breakdown.length > 0 ? breakdown[0].count : 1;

  return (
    <div className="stats-page">
      <div className="stats-header">
        <span className="page-pill">Snapshot</span>
        <h1 className="page-title">Your Language Insights</h1>
        <p className="page-subtitle">
          A quick look at the languages you have checked most often.
        </p>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Checks"
          value={stats?.totalDetections ?? 0}
          accent="accent"
        />
        <StatCard
          label="Most Spotted"
          value={stats?.mostDetectedLanguage || "—"}
          accent="default"
        />
        <StatCard
          label="Average Match"
          value={`${stats?.averageConfidence ?? 0}%`}
          accent="sage"
        />
        <StatCard
          label="Community Accuracy"
          value={
            stats?.communityAccuracy !== null && stats?.communityAccuracy !== undefined
              ? `${stats.communityAccuracy}%`
              : "—"
          }
          accent="tint"
        />
      </div>

      <section className="breakdown-card">
        <h2 className="breakdown-title">Breakdown by Language</h2>

        {breakdown.length === 0 ? (
          <div className="breakdown-empty">
            <p>Check a few sentences first to see your breakdown appear here.</p>
            <Link to="/" className="stats-cta">
              Go to Detector →
            </Link>
          </div>
        ) : (
          <div className="breakdown-list">
            {breakdown.map((entry, idx) => {
              const widthPercent = Math.max((entry.count / maxCount) * 100, 4);
              return (
                <div key={entry.language} className="breakdown-row">
                  <div className="breakdown-meta">
                    <span className="breakdown-lang">{entry.language}</span>
                    <span className="breakdown-count">
                      {entry.count} {entry.count === 1 ? "check" : "checks"}
                    </span>
                  </div>
                  <div className="breakdown-track">
                    <div
                      className={
                        idx === 0 ? "breakdown-fill top" : "breakdown-fill"
                      }
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {stats?.totalCorrections > 0 && (
          <div className="export-row">
            <span className="export-note">
              {stats.totalCorrections}{" "}
              {stats.totalCorrections === 1 ? "correction" : "corrections"} saved
            </span>
            <a href={getFeedbackExportUrl()} className="export-btn" download>
              Export Corrections
            </a>
          </div>
        )}
      </section>
    </div>
  );
}

export default StatsPage;
