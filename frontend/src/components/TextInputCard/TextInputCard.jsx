import SamplePrompts from "../SamplePrompts/SamplePrompts";
import "./TextInputCard.css";

function TextInputCard({
  text,
  setText,
  onDetect,
  onClear,
  loading,
  liveMode,
  onToggleLive,
  liveChecking,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onDetect();
  };

  return (
    <form className="input-card" onSubmit={handleSubmit}>
      <div className="input-card-header">
        <label htmlFor="language-input" className="input-label">
          Paste or type any sentence
        </label>
        <span className="char-count">{text.length} chars</span>
      </div>

      <textarea
        id="language-input"
        className="input-textarea"
        rows={7}
        placeholder="Write something here — a quote, message, or short paragraph..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="input-footer-row">
        <label className="live-toggle">
          <input
            type="checkbox"
            checked={liveMode}
            onChange={onToggleLive}
            className="live-checkbox"
          />
          <span className="live-switch" aria-hidden="true" />
          <span className="live-label">
            Spot as you type
            {liveChecking && <span className="live-status">Updating…</span>}
          </span>
        </label>

        <div className="input-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClear}
            disabled={loading || !text}
          >
            Clear
          </button>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !text.trim()}
          >
            {loading ? "Checking..." : "Spot Language →"}
          </button>
        </div>
      </div>

      <SamplePrompts onSelect={(sampleText) => setText(sampleText)} />
    </form>
  );
}

export default TextInputCard;
