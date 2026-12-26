import { useState } from "react";
import { predictLanguage } from "../../services/api";
import TextInputCard from "../../components/TextInputCard/TextInputCard";
import ResultCard from "../../components/ResultCard/ResultCard";
import Loader from "../../components/Loader/Loader";
import "./HomePage.css";

function HomePage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDetect = async () => {
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const data = await predictLanguage(text);
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while checking your text. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setText("");
    setResult(null);
    setError("");
  };

  return (
    <div className="home-page">
      <div className="home-hero">
        <h1 className="home-title">Detect Any Language Instantly</h1>
        <p className="home-subtitle">
          Instantly identify text across 10 languages and save your recent checks.
        </p>
      </div>

      <TextInputCard
        text={text}
        setText={setText}
        onDetect={handleDetect}
        onClear={handleClear}
        loading={loading}
      />

      {loading && <Loader />}
      {error && <div className="error-banner">{error}</div>}
      {result && <ResultCard result={result} />}
    </div>
  );
}

export default HomePage;
