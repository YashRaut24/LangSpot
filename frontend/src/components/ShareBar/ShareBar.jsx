import { useState } from "react";
import {
    buildShareSummary,
    downloadResultSnapshot,
} from "../../utils/createResultSnapshot";
import "./ShareBar.css";

function ShareBar({ result }) {
    const [copied, setCopied] = useState(false);
    const [savingImg, setSavingImg] = useState(false);

    const handleCopySummary = async () => {
        try {
            await navigator.clipboard.writeText(buildShareSummary(result));
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            setCopied(false);
        }
    };

    const handleSaveImage = async () => {
        setSavingImg(true);
        try {
            await downloadResultSnapshot(result);
        } finally {
            setSavingImg(false);
        }
    };

    return (
        <div className="share-bar">
            <button
                type="button"
                className={copied ? "share-btn share-btn-done" : "share-btn"}
                onClick={handleCopySummary}
            >
                {copied ? "Summary copied!" : "Copy summary"}
            </button>

            <button
                type="button"
                className="share-btn share-btn-primary"
                onClick={handleSaveImage}
                disabled={savingImg}
            >
                {savingImg ? "Saving card..." : "Save card as image"}
            </button>
        </div>
    );
}

export default ShareBar;