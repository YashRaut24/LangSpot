import { useState } from "react";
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

function HistoryItem({ item, onDelete, onToggleStar, onUpdateTags, onTagClick }) {
  const [copied, setCopied] = useState(false);
  const [addingTag, setAddingTag] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const tags = item.tags || [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const cleaned = tagInput.trim().toLowerCase().slice(0, 20);
    if (!cleaned || tags.includes(cleaned) || tags.length >= 5) {
      setTagInput("");
      setAddingTag(false);
      return;
    }
    onUpdateTags(item._id, [...tags, cleaned]);
    setTagInput("");
    setAddingTag(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    onUpdateTags(
      item._id,
      tags.filter((t) => t !== tagToRemove)
    );
  };

  return (
    <article className={item.isStarred ? "history-item starred" : "history-item"}>
      <div className="history-item-top">
        <div className="history-badges">
          <LanguageBadge language={item.predictedLanguage} />
          <span className="history-match">{Math.round(item.confidence)}% match</span>
        </div>

        <div className="history-top-right">
          <span className="history-date">{formatDate(item.createdAt)}</span>
          <button
            type="button"
            className={item.isStarred ? "star-btn active" : "star-btn"}
            onClick={() => onToggleStar(item._id)}
            aria-label={item.isStarred ? "Remove star" : "Star this check"}
            title={item.isStarred ? "Unstar" : "Star"}
          >
            {item.isStarred ? "★" : "☆"}
          </button>
        </div>
      </div>

      <p className="history-text">{item.text}</p>

      <div className="history-tags">
        {tags.map((tag) => (
          <span key={tag} className="tag-pill">
            <button
              type="button"
              className="tag-label-btn"
              onClick={() => onTagClick(tag)}
              title={`Filter by #${tag}`}
            >
              #{tag}
            </button>
            <button
              type="button"
              className="tag-remove-btn"
              onClick={() => handleRemoveTag(tag)}
              aria-label={`Remove tag ${tag}`}
            >
              ×
            </button>
          </span>
        ))}

        {!addingTag && tags.length < 5 && (
          <button
            type="button"
            className="add-tag-btn"
            onClick={() => setAddingTag(true)}
          >
            + Tag
          </button>
        )}

        {addingTag && (
          <form className="add-tag-form" onSubmit={handleAddTag}>
            <input
              type="text"
              className="add-tag-input"
              placeholder="e.g. quote"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              maxLength={20}
              autoFocus
              onBlur={() => {
                setAddingTag(false);
                setTagInput("");
              }}
            />
          </form>
        )}
      </div>

      <div className="history-item-footer">
        <span className="history-length">{item.text.length} chars</span>
        <div className="history-footer-actions">
          <button
            type="button"
            className={copied ? "history-copy-btn copied" : "history-copy-btn"}
            onClick={handleCopy}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            type="button"
            className="history-delete-btn"
            onClick={() => onDelete(item._id)}
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export default HistoryItem;