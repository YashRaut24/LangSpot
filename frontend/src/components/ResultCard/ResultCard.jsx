import ClueHighlighter from "../ClueHighlighter/ClueHighlighter";
import ProbabilityBars from "../ProbabilityBars/ProbabilityBars";
import FeedbackBar from "../FeedbackBar/FeedbackBar";
import ShareBar from "../ShareBar/ShareBar";
import "./ResultCard.css";

function ResultCard({ result, onSave, saving }) {
  const isSaved = Boolean(result._id);

  return (
    <section className="result-card">
      <div className="result-header">
        <div>
          <p className="result-eyebrow">Looks like</p>
          <h2 className="result-language">{result.predictedLanguage}</h2>
        </div>

        <div className="match-stamp" aria-label={`${result.confidence.toFixed(1)} percent match`}>
          <span className="stamp-value">{Math.round(result.confidence)}%</span>
          <span className="stamp-label">Match</span>
        </div>
      </div>

      <ClueHighlighter
        text={result.text}
        language={result.predictedLanguage}
        clueWords={result.clueWords}
      />

      <ProbabilityBars probabilities={result.topProbabilities} />
      <ShareBar result={result} />

      {isSaved ? (
        <FeedbackBar
          key={result._id}
          predictionId={result._id}
          predictedLanguage={result.predictedLanguage}
          initialFeedback={result.isCorrect}
        />
      ) : (
        <div className="save-preview-bar">
          <span className="save-preview-note">Live preview — not saved yet</span>
          <button
            type="button"
            className="save-history-btn"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save to history"}
          </button>
        </div>
      )}

      <details className="cleaned-details">
        <summary className="cleaned-summary">View text used for detection</summary>
        <p className="cleaned-text">{result.cleanedText}</p>
      </details>
    </section>
  );
}

export default ResultCard;
