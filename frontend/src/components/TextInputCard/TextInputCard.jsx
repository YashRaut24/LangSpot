import SamplePrompts from "../SamplePrompts/SamplePrompts";
import "./TextInputCard.css";

function TextInputCard({ text, setText, onDetect, onClear, loading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onDetect();
  };

  return (
    <form className="input-card" onSubmit={handleSubmit}>
      <label htmlFor="language-input" className="input-label">
        Enter or paste text
      </label>
      <textarea
        id="language-input"
        className="input-textarea"
        rows={6}
        placeholder="Type a sentence in English, French, Spanish, German, Italian, Portuguese, Dutch, Swedish, Danish, or Turkish..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div className="input-footer">
        <span className="char-count">{text.length} characters</span>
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
            {loading ? "Detecting..." : "Detect Language"}
          </button>
        </div>
      </div>

      <SamplePrompts onSelect={(sampleText) => setText(sampleText)} />
    </form>
  );
}

export default TextInputCard;
