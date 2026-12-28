import { useRef, useState } from "react";
import { parseUploadedFile } from "../../utils/parseUploadedFile";
import "./FileDropZone.css";

function FileDropZone({ onFileLoaded, loadedFile, onRemoveFile, loading }) {
    const inputRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [fileError, setFileError] = useState("");

    const handleFile = async (file) => {
        if (!file) return;
        setFileError("");
        try {
            const parsed = await parseUploadedFile(file);
            onFileLoaded(parsed);
        } catch (err) {
            setFileError(err.message || "Could not read that file.");
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        handleFile(file);
    };

    return (
        <div className="dropzone-card">
            <div
                className={`dropzone-area ${dragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        inputRef.current?.click();
                    }
                }}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".txt,.md,.srt"
                    className="dropzone-input"
                    onChange={(e) => {
                        handleFile(e.target.files?.[0]);
                        e.target.value = "";
                    }}
                    disabled={loading}
                />

                <div className="dropzone-stamp">↑</div>
                <p className="dropzone-title">
                    {dragging ? "Drop your file here" : "Drop a text or subtitle file"}
                </p>
                <p className="dropzone-subtitle">
                    Supports <strong>.txt</strong>, <strong>.md</strong>, and{" "}
                    <strong>.srt</strong> (up to 1 MB) — or click to browse
                </p>
            </div>

            {loadedFile && (
                <div className="loaded-file-bar">
                    <div className="loaded-file-meta">
                        <span className="file-type-pill">{loadedFile.fileType}</span>
                        <div>
                            <p className="loaded-file-name">{loadedFile.fileName}</p>
                            <p className="loaded-file-count">
                                {loadedFile.lineCount} lines checked
                                {loadedFile.truncated ? " (first 150 lines)" : ""}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="file-remove-btn"
                        onClick={onRemoveFile}
                        disabled={loading}
                    >
                        Remove
                    </button>
                </div>
            )}

            {fileError && <p className="dropzone-error">{fileError}</p>}
        </div>
    );
}

export default FileDropZone;