import SamplePrompts from "../SamplePrompts/SamplePrompts";
import "./TextInputCard.css";

function TextInputCard({ text, setText, onDetect, onClear, loading }) {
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

      <SamplePrompts onSelect={(sampleText) => setText(sampleText)} />
    </form>
  );
}

export default TextInputCard;
