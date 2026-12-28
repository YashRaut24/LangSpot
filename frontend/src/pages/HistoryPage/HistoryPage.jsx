import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { clearAllHistory, deleteHistoryItem, fetchHistory, toggleHistoryStar, updateHistoryTags, } from "../../services/api";
import HistoryItem from "../../components/HistoryItem/HistoryItem";
import Loader from "../../components/Loader/Loader";
import "./HistoryPage.css";

const LANGUAGES = [
  "All",
  "English",
  "French",
  "Spanish",
  "Portuguese",
  "Italian",
  "Swedish",
  "Dutch",
  "Turkish",
  "German",
  "Danish",
];

function HistoryPage() {
  const [items, setItems] = useState([]);
  const [language, setLanguage] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [activeTag, setActiveTag] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (language !== "All") params.language = language;
      if (search.trim()) params.search = search.trim();
      if (starredOnly) params.starred = "true";
      if (activeTag) params.tag = activeTag;
      const data = await fetchHistory(params);
      setItems(data);
    } catch {
      setError("Could not load your saved checks right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [language, search, starredOnly, activeTag]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch {
      setError("Could not remove that entry. Please try again.");
    }
  };

  const handleToggleStar = async (id) => {
    try {
      const updated = await toggleHistoryStar(id);
      setItems((prev) => {
        const next = prev.map((item) => (item._id === id ? updated : item));
        if (starredOnly && !updated.isStarred) {
          return next.filter((item) => item._id !== id);
        }
        return [...next].sort((a, b) => {
          if (Boolean(b.isStarred) !== Boolean(a.isStarred)) {
            return b.isStarred ? 1 : -1;
          }
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
      });
    } catch {
      setError("Could not update star status. Please try again.");
    }
  };

  const handleUpdateTags = async (id, tags) => {
    try {
      const updated = await updateHistoryTags(id, tags);
      setItems((prev) => {
        const next = prev.map((item) => (item._id === id ? updated : item));
        if (activeTag && !updated.tags.includes(activeTag)) {
          return next.filter((item) => item._id !== id);
        }
        return next;
      });
    } catch {
      setError("Could not update tags. Please try again.");
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Remove all saved checks from your history?")) return;
    try {
      await clearAllHistory();
      setItems([]);
    } catch {
      setError("Could not clear history right now. Please try again.");
    }
  };

  return (
    <div className="history-page">
      <div className="page-header">
        <div>
          <span className="page-pill">Saved checks</span>
          <h1 className="page-title">Your History</h1>
          <p className="page-subtitle">
            Browse, search, or tidy up the sentences you have already checked.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className="clear-all-btn"
            onClick={handleClearAll}
          >
            Clear All
          </button>
        )}
      </div>

      <div className="history-controls">
        <input
          type="text"
          className="history-search"
          placeholder="Search saved sentences..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="history-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Filter by language"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang === "All" ? "All languages" : lang}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={starredOnly ? "starred-filter-btn active" : "starred-filter-btn"}
          onClick={() => setStarredOnly((prev) => !prev)}
        >
          {starredOnly ? "★ Starred" : "☆ Starred"}
        </button>
      </div>

      {activeTag && (
        <div className="active-tag-bar">
          <span>Filtered by tag: <strong>#{activeTag}</strong></span>
          <button
            type="button"
            className="clear-tag-btn"
            onClick={() => setActiveTag("")}
          >
            Clear ×
          </button>
        </div>
      )}
      {loading && <Loader message="Loading your saved checks..." />}

      {!loading && error && <div className="history-error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="history-empty">
          <div className="empty-stamp">∅</div>
          <h2 className="empty-title">No saved checks found</h2>
          <p className="empty-desc">
            {search || language !== "All" || starredOnly || activeTag
              ? "Try clearing your search or choosing a different language."
              : "Once you spot a language, it will show up right here."}
          </p>
          <Link to="/" className="empty-cta">
            Spot a Language →
          </Link>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="history-list">
          {items.map((item) => (
            <HistoryItem
              key={item._id}
              item={item}
              onDelete={handleDelete}
              onToggleStar={handleToggleStar}
              onUpdateTags={handleUpdateTags}
              onTagClick={(tag) => setActiveTag(tag)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default HistoryPage;
