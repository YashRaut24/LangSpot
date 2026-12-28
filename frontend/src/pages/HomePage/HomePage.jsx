import { useEffect, useRef, useState } from "react";
import { predictLanguage, predictMixedLanguage } from "../../services/api";
import TextInputCard from "../../components/TextInputCard/TextInputCard";
import ResultCard from "../../components/ResultCard/ResultCard";
import Loader from "../../components/Loader/Loader";
import MixedResult from "../../components/MixedResult/MixedResult";
import FileDropZone from "../../components/FileDropZone/FileDropZone";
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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [mixedWarning, setMixedWarning] = useState(null);
  const [mode, setMode] = useState("single"); // "single" | "mixed"
  const [liveMode, setLiveMode] = useState(false);
  const [liveChecking, setLiveChecking] = useState(false);
  const [loadedFile, setLoadedFile] = useState(null);

  const requestIdRef = useRef(0);
  const skipNextLiveRef = useRef(false);

  const runDetection = async (inputText, activeMode, { save = true, isLive = false } = {}) => {
    const reqId = ++requestIdRef.current;

    if (isLive) {
      setLiveChecking(true);
    } else {
      setLoading(true);
      setResult(null);
    }

    setError("");
    setMixedWarning(null);

    try {
      const data =
        activeMode === "mixed"
          ? await predictMixedLanguage(inputText)
          : await predictLanguage(inputText, save);

      // Ignore outdated responses from earlier keystrokes
      if (reqId !== requestIdRef.current) return;
      setResult(data);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;

      if (err.response?.data?.code === "MIXED_LANGUAGE") {
        setResult(null);
        setMixedWarning({
          message: err.response.data.message,
          languages: err.response.data.languages || [],
        });
      } else {
        setResult(null);
        setError(
          err.response?.data?.message ||
            "Something went wrong while checking your text. Please try again in a moment."
        );
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
        setLiveChecking(false);
      }
    }
  };

  // Debounced live detection (~400 ms pause after typing)
  useEffect(() => {
    if (!liveMode || mode === "file") return;

    if (skipNextLiveRef.current) {
      skipNextLiveRef.current = false;
      return;
    }

    const trimmed = text.trim();
    if (trimmed.length < 3) {
      requestIdRef.current += 1;
      setLiveChecking(false);
      setResult(null);
      setError("");
      setMixedWarning(null);
      return;
    }

    const timer = setTimeout(() => {
      runDetection(trimmed, mode, { save: false, isLive: true });
    }, 400);

    return () => clearTimeout(timer);
  }, [text, mode, liveMode]);

  const handleDetect = (overrideMode) => {
    const activeMode = overrideMode || mode;
    if (!text.trim()) return;
    runDetection(text.trim(), activeMode, { save: true, isLive: false });
  };

  const handleSaveLive = async () => {
    if (!text.trim() || saving) return;
    setSaving(true);
    try {
      const saved = await predictLanguage(text.trim(), true);
      setResult(saved);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save this check right now. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchToMixed = () => {
    skipNextLiveRef.current = liveMode;
    setMode("mixed");
    setMixedWarning(null);
    setError("");
    handleDetect("mixed");
  };

  const handleToggleLive = () => {
    setLiveMode((prev) => !prev);
  };

  const handleClear = () => {
    requestIdRef.current += 1;
    setText("");
    setResult(null);
    setError("");
    setMixedWarning(null);
    setLiveChecking(false);
    setLoadedFile(null);
  };

  const handleFileLoaded = (parsed) => {
    setLoadedFile(parsed);
    setText(parsed.text);
    runDetection(parsed.text, "mixed", { save: false, isLive: false });
  };

  const handleRemoveFile = () => {
    requestIdRef.current += 1;
    setLoadedFile(null);
    setText("");
    setResult(null);
    setError("");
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
              onClick={() => {
                requestIdRef.current += 1;
                setMode("single");
                setResult(null);
                setError("");
                setMixedWarning(null);
                setLoadedFile(null);
              }}
            >
              Single text
            </button>
            <button
              type="button"
              className={mode === "mixed" ? "mode-btn active" : "mode-btn"}
              onClick={() => {
                requestIdRef.current += 1;
                setMode("mixed");
                setResult(null);
                setError("");
                setMixedWarning(null);
                setLoadedFile(null);
              }}
            >
              Mixed paragraph
            </button>
            <button
              type="button"
              className={mode === "file" ? "mode-btn active" : "mode-btn"}
              onClick={() => {
                requestIdRef.current += 1;
                setMode("file");
                setResult(null);
                setError("");
                setMixedWarning(null);
              }}
            >
              Upload file
            </button>
          </div>
          {mode === "file" ? (
            <FileDropZone
              onFileLoaded={handleFileLoaded}
              loadedFile={loadedFile}
              onRemoveFile={handleRemoveFile}
              loading={loading}
            />
          ) : (
            <TextInputCard
              text={text}
              setText={setText}
              onDetect={handleDetect}
              onClear={handleClear}
              loading={loading}
              liveMode={liveMode}
              onToggleLive={handleToggleLive}
              liveChecking={liveChecking}
            />
          )}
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
            mode === "mixed" || mode === "file" ? (
              <MixedResult result={result} />
            ) : (
              <ResultCard
                result={result}
                onSave={handleSaveLive}
                saving={saving}
              />
            )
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
