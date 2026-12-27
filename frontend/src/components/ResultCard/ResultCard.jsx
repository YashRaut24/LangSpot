import ClueHighlighter from "../ClueHighlighter/ClueHighlighter";
import ProbabilityBars from "../ProbabilityBars/ProbabilityBars";
import "./ResultCard.css";
import FeedbackBar from "../FeedbackBar/FeedbackBar";

function ResultCard({ result }) {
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
      
      <FeedbackBar
        key={result._id}
        predictionId={result._id}
        predictedLanguage={result.predictedLanguage}
        initialFeedback={result.isCorrect}
      />
      <details className="cleaned-details">
        <summary className="cleaned-summary">View text used for detection</summary>
        <p className="cleaned-text">{result.cleanedText}</p>
      </details>
    </section>
  );
}

export default ResultCard;
