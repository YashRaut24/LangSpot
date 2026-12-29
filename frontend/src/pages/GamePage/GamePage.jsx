import { useState } from "react";
import { predictLanguage } from "../../services/api";
import { buildGameRounds } from "../../data/mysteryPhrases";
import LanguageBadge from "../../components/LanguageBadge/LanguageBadge";
import "./GamePage.css";

const TOTAL_ROUNDS = 7;

function GamePage() {
    const [rounds, setRounds] = useState(() => buildGameRounds(TOTAL_ROUNDS));
    const [roundIndex, setRoundIndex] = useState(0);
    const [userScore, setUserScore] = useState(0);
    const [botScore, setBotScore] = useState(0);
    const [userGuess, setUserGuess] = useState(null);
    const [botResult, setBotResult] = useState(null);
    const [checking, setChecking] = useState(false);
    const [botError, setBotError] = useState("");
    const [finished, setFinished] = useState(false);

    const currentRound = rounds[roundIndex];
    const answered = userGuess !== null;

    const handleGuess = async (choice) => {
        if (answered || checking) return;

        setUserGuess(choice);
        setChecking(true);
        setBotError("");

        const userGotIt = choice === currentRound.language;
        if (userGotIt) setUserScore((prev) => prev + 1);

        try {
            // save = false keeps quiz phrases out of History and Stats
            const data = await predictLanguage(currentRound.text, false);
            setBotResult(data);
            if (data.predictedLanguage === currentRound.language) {
                setBotScore((prev) => prev + 1);
            }
        } catch {
            setBotError("LangSpot couldn't make a guess this round.");
        } finally {
            setChecking(false);
        }
    };

    const handleNext = () => {
        if (roundIndex + 1 >= rounds.length) {
            setFinished(true);
            return;
        }
        setRoundIndex((prev) => prev + 1);
        setUserGuess(null);
        setBotResult(null);
        setBotError("");
    };

    const handlePlayAgain = () => {
        setRounds(buildGameRounds(TOTAL_ROUNDS));
        setRoundIndex(0);
        setUserScore(0);
        setBotScore(0);
        setUserGuess(null);
        setBotResult(null);
        setBotError("");
        setFinished(false);
    };

    const getWinnerText = () => {
        if (userScore > botScore) return "You beat LangSpot!";
        if (botScore > userScore) return "LangSpot takes this match!";
        return "It's a dead heat — great game!";
    };

    const getOptionClass = (option) => {
        if (!answered) return "game-option";
        if (option === currentRound.language) return "game-option correct";
        if (option === userGuess) return "game-option wrong";
        return "game-option dimmed";
    };

    return (
        <div className="game-page">
            <div className="game-header">
                <div>
                    <span className="page-pill">Mini-game</span>
                    <h1 className="page-title">You vs. LangSpot</h1>
                    <p className="page-subtitle">
                        Read the mystery phrase and guess the language before LangSpot reveals its answer.
                    </p>
                </div>

                <div className="scoreboard">
                    <div className="score-box">
                        <span className="score-label">You</span>
                        <span className="score-num">{userScore}</span>
                    </div>
                    <span className="score-vs">vs</span>
                    <div className="score-box bot">
                        <span className="score-label">LangSpot</span>
                        <span className="score-num">{botScore}</span>
                    </div>
                </div>
            </div>

            {finished ? (
                <section className="game-finish-card">
                    <div className="finish-stamp">
                        {userScore}:{botScore}
                    </div>
                    <h2 className="finish-title">{getWinnerText()}</h2>
                    <p className="finish-desc">
                        You got <strong>{userScore}</strong> out of {TOTAL_ROUNDS} right, and LangSpot got{" "}
                        <strong>{botScore}</strong> out of {TOTAL_ROUNDS}.
                    </p>
                    <button type="button" className="game-primary-btn" onClick={handlePlayAgain}>
                        Play Again →
                    </button>
                </section>
            ) : (
                <section className="game-card">
                    <div className="round-meta">
                        <span className="round-pill">
                            Round {roundIndex + 1} of {rounds.length}
                        </span>
                        <div className="round-progress-track">
                            <div
                                className="round-progress-fill"
                                style={{ width: `${((roundIndex + (answered ? 1 : 0)) / rounds.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    <blockquote className="mystery-quote">
                        “{currentRound.text}”
                    </blockquote>

                    <div className="game-options">
                        {currentRound.options.map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={getOptionClass(option)}
                                onClick={() => handleGuess(option)}
                                disabled={answered || checking}
                            >
                                {option}
                            </button>
                        ))}
                    </div>

                    {answered && (
                        <div className="reveal-panel">
                            <div className="reveal-grid">
                                <div className="reveal-box">
                                    <span className="reveal-label">Real answer</span>
                                    <LanguageBadge language={currentRound.language} />
                                </div>

                                <div className="reveal-box">
                                    <span className="reveal-label">Your guess</span>
                                    <span
                                        className={
                                            userGuess === currentRound.language
                                                ? "reveal-verdict right"
                                                : "reveal-verdict wrong"
                                        }
                                    >
                                        {userGuess} {userGuess === currentRound.language ? "✓" : "✕"}
                                    </span>
                                </div>

                                <div className="reveal-box">
                                    <span className="reveal-label">LangSpot guessed</span>
                                    {checking ? (
                                        <span className="reveal-pending">Thinking...</span>
                                    ) : botError ? (
                                        <span className="reveal-verdict wrong">Unavailable</span>
                                    ) : (
                                        <span
                                            className={
                                                botResult?.predictedLanguage === currentRound.language
                                                    ? "reveal-verdict right"
                                                    : "reveal-verdict wrong"
                                            }
                                        >
                                            {botResult?.predictedLanguage}{" "}
                                            ({Math.round(botResult?.confidence || 0)}%){" "}
                                            {botResult?.predictedLanguage === currentRound.language ? "✓" : "✕"}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {botError && <p className="reveal-error">{botError}</p>}

                            {!checking && botResult?.clueWords?.length > 0 && (
                                <p className="reveal-clues">
                                    Top clues LangSpot spotted:{" "}
                                    <strong>
                                        {botResult.clueWords
                                            .slice(0, 3)
                                            .map((c) => c.word)
                                            .join(", ")}
                                    </strong>
                                </p>
                            )}

                            <div className="reveal-footer">
                                <button
                                    type="button"
                                    className="game-primary-btn"
                                    onClick={handleNext}
                                    disabled={checking}
                                >
                                    {roundIndex + 1 >= rounds.length ? "See Final Score →" : "Next Phrase →"}
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default GamePage;