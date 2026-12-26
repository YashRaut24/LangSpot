import LanguageBadge from "../LanguageBadge/LanguageBadge";
import "./HistoryItem.css";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryItem({ item, onDelete }) {
  return (
    <article className="history-item">
      <div className="history-item-top">
        <div className="history-badges">
          <LanguageBadge language={item.predictedLanguage} />
          <span className="history-match">{Math.round(item.confidence)}% match</span>
        </div>
        <span className="history-date">{formatDate(item.createdAt)}</span>
      </div>

      <p className="history-text">{item.text}</p>

      <div className="history-item-footer">
        <span className="history-length">{item.text.length} chars</span>
        <button
          type="button"
          className="history-delete-btn"
          onClick={() => onDelete(item._id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}

export default HistoryItem;
