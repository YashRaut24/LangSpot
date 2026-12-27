import "./ClueHighlighter.css";

function getTier(strength) {
  if (strength >= 75) return "high";
  if (strength >= 50) return "mid";
  return "low";
}

function ClueHighlighter({ text, language, clueWords = [] }) {
  if (!text || clueWords.length === 0) return null;

  const clueMap = new Map(
    clueWords.map((item) => [item.word.toLowerCase(), item.strength])
  );

  // Unicode-aware split preserves punctuation, spacing, and accented letters
  const parts = text.split(/([\p{L}\p{N}_]+)/gu);

  return (
    <div className="clue-section">
      <div className="clue-header">
        <h3 className="clue-title">Why it picked {language}</h3>
        <span className="clue-hint">Hover a word</span>
      </div>

      <p className="clue-text-box">
        {parts.map((part, index) => {
          const strength = clueMap.get(part.toLowerCase());
          if (strength === undefined) {
            return <span key={index}>{part}</span>;
          }

          const tier = getTier(strength);
          return (
            <mark
              key={index}
              className={`clue-word clue-${tier}`}
              tabIndex={0}
              data-tooltip={`${Math.round(strength)}% clue for ${language}`}
              aria-label={`${part}, ${Math.round(strength)} percent clue for ${language}`}
            >
              {part}
            </mark>
          );
        })}
      </p>

      <div className="clue-legend" aria-hidden="true">
        <span className="legend-item">
          <span className="legend-swatch swatch-low" /> Mild
        </span>
        <span className="legend-item">
          <span className="legend-swatch swatch-mid" /> Strong
        </span>
        <span className="legend-item">
          <span className="legend-swatch swatch-high" /> Very strong
        </span>
      </div>
    </div>
  );
}

export default ClueHighlighter;
