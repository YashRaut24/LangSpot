import { useState } from "react";
import { predictBatchLanguages } from "../../services/api";
import LanguageBadge from "../../components/LanguageBadge/LanguageBadge";
import Loader from "../../components/Loader/Loader";
import "./BatchPage.css";

const SAMPLE_BATCH = [
    "Good morning! Hope your day is off to a great start.",
    "Bonjour, pouvez-vous m'envoyer le document ce soir ?",
    "Hola equipo, la reunión comienza a las tres.",
    "Guten Morgen, das Treffen wurde auf Freitag verschoben.",
    "Ciao a tutti, ci vediamo domani in ufficio.",
    "Bugün hava gerçekten çok güzel.",
    "Det er en rigtig god idé.",
].join("\n");

function escapeCsvCell(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
}

function BatchPage() {
    const [input, setInput] = useState("");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const lineCount = input
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean).length;

    const handleCheckAll = async (e) => {
        e.preventDefault();
        const lines = input
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);

        if (lines.length === 0) return;

        setLoading(true);
        setError("");
        setData(null);

        try {
            const res = await predictBatchLanguages(lines);
            setData(res);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not check those lines right now. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleExportCsv = () => {
        if (!data?.results?.length) return;

        const rows = ["Row,Text,Language,Match (%)"];
        for (const item of data.results) {
            rows.push(
                `${item.row},${escapeCsvCell(item.text)},${escapeCsvCell(item.language)},${item.confidence}`
            );
        }

        const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "langspot_batch_results.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleClear = () => {
        setInput("");
        setData(null);
        setError("");
    };

    return (
        <div className="batch-page">
            <div className="batch-header">
                <span className="page-pill">Multi-line checker</span>
                <h1 className="page-title">Batch Language Check</h1>
                <p className="page-subtitle">
                    Paste multiple messages (one per line), spot every language at once, and download the table as a spreadsheet file.
                </p>
            </div>

            <form className="batch-card" onSubmit={handleCheckAll}>
                <div className="batch-card-top">
                    <label htmlFor="batch-input" className="batch-label">
                        One message per line (up to 200 lines)
                    </label>
                    <span className="batch-count">
                        {lineCount} {lineCount === 1 ? "line" : "lines"}
                    </span>
                </div>

                <textarea
                    id="batch-input"
                    className="batch-textarea"
                    rows={7}
                    placeholder={"Hello, how are you today?\nBonjour, comment allez-vous ?\nHola, ¿qué tal?"}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />

                <div className="batch-actions">
                    <button
                        type="button"
                        className="batch-btn-ghost"
                        onClick={() => {
                            setInput(SAMPLE_BATCH);
                            setError("");
                        }}
                        disabled={loading}
                    >
                        Load sample list
                    </button>

                    <div className="batch-actions-right">
                        <button
                            type="button"
                            className="batch-btn-secondary"
                            onClick={handleClear}
                            disabled={loading || (!input && !data)}
                        >
                            Clear
                        </button>
                        <button
                            type="submit"
                            className="batch-btn-primary"
                            disabled={loading || lineCount === 0}
                        >
                            {loading ? "Checking..." : "Check All Lines →"}
                        </button>
                    </div>
                </div>
            </form>

            {loading && <Loader message="Checking every line..." />}
            {error && <div className="batch-error">{error}</div>}

            {!loading && data && (
                <section className="batch-results-card">
                    <div className="batch-results-top">
                        <div>
                            <h2 className="batch-results-title">
                                Results ({data.total} {data.total === 1 ? "line" : "lines"})
                            </h2>
                            <div className="batch-summary-pills">
                                {data.summary.map((s) => (
                                    <span key={s.language} className="summary-pill">
                                        {s.language} · {s.count}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            className="batch-export-btn"
                            onClick={handleExportCsv}
                        >
                            Download CSV ↓
                        </button>
                    </div>

                    <div className="batch-table-wrap">
                        <table className="batch-table">
                            <thead>
                                <tr>
                                    <th className="col-num">#</th>
                                    <th>Message</th>
                                    <th className="col-lang">Language</th>
                                    <th className="col-match">Match</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.results.map((item) => (
                                    <tr key={item.row}>
                                        <td className="col-num">{item.row}</td>
                                        <td className="col-text">{item.text}</td>
                                        <td className="col-lang">
                                            {item.language === "Unknown" ? (
                                                <span className="unknown-badge">Unknown</span>
                                            ) : (
                                                <LanguageBadge language={item.language} />
                                            )}
                                        </td>
                                        <td className="col-match">
                                            {item.language === "Unknown" ? "—" : `${item.confidence}%`}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}

export default BatchPage;