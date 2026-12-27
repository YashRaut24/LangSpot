import "./MixedResult.css";

function getLangClass(language) {
    return `lang-color-${language.toLowerCase()}`;
}

function MixedResult({ result }) {
    return (
        <section className="mixed-card">
            <div className="mixed-header">
                <p className="mixed-eyebrow">
                    {result.is_mixed ? "Mixed languages found" : "Single language detected"}
                </p>
                <h2 className="mixed-summary">{result.summary}</h2>
            </div>

            {/* Stacked proportion bar */}
            <div className="mixed-bar" aria-label="Language breakdown">
                {result.breakdown.map((item) => (
                    <div
                        key={item.language}
                        className={`mixed-bar-seg ${getLangClass(item.language)}`}
                        style={{ width: `${item.percentage}%` }}
                        title={`${item.language}: ${item.percentage}%`}
                    />
                ))}
            </div>

            {/* Legend chips */}
            <div className="mixed-legend">
                {result.breakdown.map((item) => (
                    <span
                        key={item.language}
                        className={`mixed-chip ${getLangClass(item.language)}`}
                    >
                        <span className="mixed-dot" />
                        {item.language} · {Math.round(item.percentage)}%
                    </span>
                ))}
            </div>

            {/* Color-coded sentences */}
            <div className="mixed-sentences">
                {result.segments.map((seg, index) => (
                    <div
                        key={index}
                        className={`mixed-sentence ${getLangClass(seg.language)}`}
                    >
                        <p className="mixed-sentence-text">{seg.text}</p>
                        <span className="mixed-sentence-meta">
                            {seg.language} · {Math.round(seg.confidence)}% match
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default MixedResult;