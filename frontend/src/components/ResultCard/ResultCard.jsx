import LanguageBadge from "../LanguageBadge/LanguageBadge";
import ProbabilityBars from "../ProbabilityBars/ProbabilityBars";
import "./ResultCard.css";

function ResultCard({ result }) {
  return (
    <section className="result-card">
      <div className="result-header">
        <div>
          <p className="result-eyebrow">Detected Language</p>
          <div className="result-title-row">
            <h2 className="result-language">{result.predictedLanguage}</h2>
            <LanguageBadge language={`${result.confidence.toFixed(2)}% match`} />
          </div>
        </div>
      </div>

      <ProbabilityBars probabilities={result.topProbabilities} />

      <details className="cleaned-details">
        <summary className="cleaned-summary">View text used for detection</summary>
        <p className="cleaned-text">{result.cleanedText}</p>
      </details>
    </section>
  );
}

export default ResultCard;
