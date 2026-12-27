import { useState } from "react";
import { predictLanguage, predictMixedLanguage } from "../../services/api";
import TextInputCard from "../../components/TextInputCard/TextInputCard";
import ResultCard from "../../components/ResultCard/ResultCard";
import Loader from "../../components/Loader/Loader";
import MixedResult from "../../components/MixedResult/MixedResult";
import "./HomePage.css";

const SUPPORTED_LANGUAGES = [
  "English",
  "French",
  "Spanish",
  "Portuguese",
  "Italian",
  "Swedish",
  "Dutch",
  "Turkish",
  "German",
  "Danish",
];

function HomePage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mixedWarning, setMixedWarning] = useState(null);
  const [mode, setMode] = useState("single"); // "single" | "mixed";

  const handleDetect = async (overrideMode) => {
    const activeMode = overrideMode || mode;
    setError("");
    setMixedWarning(null);
    setResult(null);
    setLoading(true);

    try {
      const data =
        activeMode === "mixed"
          ? await predictMixedLanguage(text)
          : await predictLanguage(text);
      setResult(data);
    } catch (err) {
      if (err.response?.data?.code === "MIXED_LANGUAGE") {
        setMixedWarning({
          message: err.response.data.message,
          languages: err.response.data.languages || [],
        });
      } else {
        setError(
          err.response?.data?.message ||
            "Something went wrong while checking your text. Please try again in a moment."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToMixed = () => {
    setMode("mixed");
    setMixedWarning(null);
    setError("");
    handleDetect("mixed");
  };

  const handleClear = () => {
    setText("");
    setResult(null);
    setError("");
    setMixedWarning(null);
  };

  return (
    <div className="home-page">
      <div className="home-hero">
        <span className="hero-pill">10 languages supported</span>
        <h1 className="home-title">
          Spot the language behind <span className="title-highlight">every word.</span>
        </h1>
        <p className="home-subtitle">
          Drop in a sentence, message, or quote — we will tell you what language it is in seconds and keep your recent checks handy.
        </p>
      </div>

      <div className="studio-grid">
        <div className="studio-left">
          <div className="mode-toggle">
            <button
              type="button"
              className={mode === "single" ? "mode-btn active" : "mode-btn"}
              onClick={() => { setMode("single"); setResult(null); setError(""); setMixedWarning(null); }}
            >
              Single text
            </button>
            <button
              type="button"
              className={mode === "mixed" ? "mode-btn active" : "mode-btn"}
              onClick={() => { setMode("mixed"); setResult(null); setError(""); setMixedWarning(null); }}
            >
              Mixed paragraph
            </button>
          </div>
          <TextInputCard
            text={text}
            setText={setText}
            onDetect={handleDetect}
            onClear={handleClear}
            loading={loading}
          />
        </div>

        <div className="studio-right">
          {loading && <Loader />}

          {!loading && mixedWarning && (
            <div className="mixed-warning-card">
              <p className="mixed-warning-title">Multiple languages spotted</p>
              <p className="mixed-warning-message">{mixedWarning.message}</p>
              {mixedWarning.languages.length > 0 && (
                <div className="mixed-warning-langs">
                  {mixedWarning.languages.map((lang) => (
                    <span key={lang} className="mixed-warning-pill">
                      {lang}
                    </span>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="mixed-switch-btn"
                onClick={handleSwitchToMixed}
              >
                Switch to Mixed paragraph →
              </button>
            </div>
          )}

          {!loading && !mixedWarning && error && (
            <div className="error-card">
              <p className="error-title">Couldn&apos;t read that text</p>
              <p className="error-message">{error}</p>
            </div>
          )}

          {!loading && !mixedWarning && !error && result && (
            mode === "mixed" ? <MixedResult result={result} /> : <ResultCard result={result} />
          )}

          {!loading && !mixedWarning && !error && !result && (
            <div className="idle-card">
              <div className="idle-stamp">?</div>
              <h2 className="idle-title">Your result appears here</h2>
              <p className="idle-desc">
                Paste a sentence on the left or tap a sample chip to see the detected language and closest matches.
              </p>
              <div className="idle-languages">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <span key={lang} className="idle-lang-tag">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HomePage;
