import { useState } from "react";
import { sendFeedback } from "../../services/api";
import "./FeedbackBar.css";

const LANGUAGES = [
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

function FeedbackBar({ predictionId, predictedLanguage, initialFeedback }) {
    const [status, setStatus] = useState(
        initialFeedback === true
            ? "confirmed"
            : initialFeedback === false
                ? "corrected"
                : "idle"
    );
    const [showPicker, setShowPicker] = useState(false);
    const [selectedLang, setSelectedLang] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const otherLanguages = LANGUAGES.filter((lang) => lang !== predictedLanguage);

    const handleConfirm = async () => {
        setSaving(true);
        setError("");
        try {
            await sendFeedback(predictionId, true);
            setStatus("confirmed");
            setShowPicker(false);
        } catch {
            setError("Could not save your feedback. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleSaveCorrection = async () => {
        if (!selectedLang) return;
        setSaving(true);
        setError("");
        try {
            await sendFeedback(predictionId, false, selectedLang);
            setStatus("corrected");
            setShowPicker(false);
        } catch {
            setError("Could not save your correction. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (status === "confirmed") {
        return (
            <div className="feedback-bar feedback-done">
                Thanks for confirming — glad we got it right!
            </div>
        );
    }

    if (status === "corrected") {
        return (
            <div className="feedback-bar feedback-done">
                Thanks! Saved your correction to help improve future results.
            </div>
        );
    }

    return (
        <div className="feedback-bar">
            <div className="feedback-row">
                <span className="feedback-prompt">Was this right?</span>
                <div className="feedback-actions">
                    <button
                        type="button"
                        className="feedback-btn"
                        onClick={handleConfirm}
                        disabled={saving}
                    >
                        Yes
                    </button>
                    <button
                        type="button"
                        className="feedback-btn feedback-btn-warn"
                        onClick={() => setShowPicker((prev) => !prev)}
                        disabled={saving}
                    >
                        Wrong language?
                    </button>
                </div>
            </div>

            {showPicker && (
                <div className="feedback-picker">
                    <select
                        className="feedback-select"
                        value={selectedLang}
                        onChange={(e) => setSelectedLang(e.target.value)}
                        aria-label="Pick the correct language"
                    >
                        <option value="">Pick the right language...</option>
                        {otherLanguages.map((lang) => (
                            <option key={lang} value={lang}>
                                {lang}
                            </option>
                        ))}
                    </select>
                    <button
                        type="button"
                        className="feedback-save-btn"
                        onClick={handleSaveCorrection}
                        disabled={!selectedLang || saving}
                    >
                        {saving ? "Saving..." : "Save fix"}
                    </button>
                </div>
            )}

            {error && <p className="feedback-error">{error}</p>}
        </div>
    );
}

export default FeedbackBar;