from pathlib import Path
from pickle import load
import re
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from preprocess import clean_function

app = FastAPI(title="LangSpot ML API")

BASE_DIR = Path(__file__).resolve().parent

with open(BASE_DIR / "model" / "CountVector1.pkl", "rb") as f:
    cv = load(f)

with open(BASE_DIR / "model" / "LangModel.pkl", "rb") as f:
    model = load(f)

with open(BASE_DIR / "model" / "CharVector.pkl", "rb") as f:
    char_cv = load(f)

with open(BASE_DIR / "model" / "CharLangModel.pkl", "rb") as f:
    char_model = load(f)

LABEL_FIX = {
    "Portugeese": "Portuguese",
    "Sweedish": "Swedish",
}

analyzer = cv.build_analyzer()

def predict_probs(cleaned_text: str):
    word_probs = model.predict_proba(cv.transform([cleaned_text]))[0]
    char_probs = char_model.predict_proba(char_cv.transform([cleaned_text]))[0]
    # 70% character patterns (short words & typos) + 30% whole words
    return 0.7 * char_probs + 0.3 * word_probs

def get_clue_words(cleaned_text: str, target_class_idx: int, limit: int = 12):
    tokens = analyzer(cleaned_text)
    seen = set()
    clues = []

    for token in tokens:
        if token in seen:
            continue
        seen.add(token)

        feat_idx = cv.vocabulary_.get(token)
        if feat_idx is None:
            continue

        # Convert log-likelihoods across all languages into a 0-100% single-word score
        log_probs = model.feature_log_prob_[:, feat_idx]
        shifted = log_probs - np.max(log_probs)
        exp_probs = np.exp(shifted)
        word_probs = exp_probs / np.sum(exp_probs)

        target_prob = float(word_probs[target_class_idx])
        top_idx = int(np.argmax(word_probs))

        # Only highlight words that genuinely point toward the winning language
        if top_idx == target_class_idx and target_prob >= 0.25:
            clues.append(
                {
                    "word": token,
                    "strength": round(target_prob * 100, 1),
                }
            )

    clues.sort(key=lambda item: item["strength"], reverse=True)
    return clues[:limit]


class TextRequest(BaseModel):
    text: str


@app.get("/")
def health_check():
    return {"status": "ok", "service": "LangSpot ML API"}


def detect_multiple_languages(text: str):
    """Return a sorted list of distinct languages if the text appears mixed."""
    raw_segments = split_into_segments(text)
    found_langs = set()

    # Check 1: Multiple sentences / lines
    if len(raw_segments) >= 2:
        for seg in raw_segments:
            seg_clean = clean_function(seg)
            if not seg_clean or len(seg_clean.split()) < 2:
                continue

            probs = predict_probs(seg_clean)
            top_idx = int(np.argmax(probs))
            confidence = float(probs[top_idx]) * 100

            if confidence >= 60.0:
                lang = LABEL_FIX.get(model.classes_[top_idx], model.classes_[top_idx])
                found_langs.add(lang)

        if len(found_langs) >= 2:
            return sorted(found_langs)

    # Check 2: Single unpunctuated line with strong clues from 2+ languages
    cleaned = clean_function(text)
    tokens = analyzer(cleaned)
    if len(raw_segments) == 1 and len(tokens) >= 6:
        strong_counts = {}
        max_prob_by_lang = {}
        seen = set()

        for token in tokens:
            if token in seen:
                continue
            seen.add(token)

            feat_idx = cv.vocabulary_.get(token)
            if feat_idx is None:
                continue

            log_probs = model.feature_log_prob_[:, feat_idx]
            shifted = log_probs - np.max(log_probs)
            exp_probs = np.exp(shifted)
            word_probs = exp_probs / np.sum(exp_probs)

            top_idx = int(np.argmax(word_probs))
            prob = float(word_probs[top_idx])
            if prob >= 0.50:
                lang = LABEL_FIX.get(model.classes_[top_idx], model.classes_[top_idx])
                strong_counts[lang] = strong_counts.get(lang, 0) + 1
                max_prob_by_lang[lang] = max(max_prob_by_lang.get(lang, 0.0), prob)

        # Require 2+ matching words AND at least 1 high-certainty signature word
        strong_langs = sorted(
            lang
            for lang, count in strong_counts.items()
            if count >= 2 and max_prob_by_lang.get(lang, 0.0) >= 0.70
        )
        if len(strong_langs) >= 2:
            return strong_langs

    return []


@app.post("/predict")
def predict_language(payload: TextRequest):
    cleaned = clean_function(payload.text)

    if not cleaned:
        raise HTTPException(
            status_code=400,
            detail="Please enter valid text (numbers, links, and HTML tags alone cannot be detected).",
        )

    mixed_langs = detect_multiple_languages(payload.text)
    if mixed_langs:
        lang_list = ", ".join(mixed_langs)
        return JSONResponse(
            status_code=400,
            content={
                "code": "MIXED_LANGUAGE",
                "languages": mixed_langs,
                "detail": f"Looks like this text contains multiple languages ({lang_list}). Please switch to Mixed paragraph mode to check each language separately.",
            },
        )

    probs = predict_probs(cleaned)

    scored = [
        {
            "language": LABEL_FIX.get(lang, lang),
            "probability": round(float(prob) * 100, 2),
        }
        for lang, prob in zip(model.classes_, probs)
    ]
    scored.sort(key=lambda item: item["probability"], reverse=True)

    top = scored[0]
    target_class_idx = int(np.argmax(probs))
    clue_words = get_clue_words(cleaned, target_class_idx)

    return {
        "language": top["language"],
        "confidence": top["probability"],
        "cleaned_text": cleaned,
        "probabilities": scored[:],
        "clue_words": clue_words,
    }

def split_into_segments(text: str):
    # Split on line breaks (great for lyrics) OR sentence endings (. ! ?)
    raw_lines = [line.strip() for line in text.splitlines() if line.strip()]
    segments = []

    for line in raw_lines:
        parts = re.split(r'(?<=[.!?])\s+', line)
        for part in parts:
            part = part.strip()
            if part:
                segments.append(part)

    return segments


@app.post("/predict-mixed")
def predict_mixed(payload: TextRequest):
    raw_segments = split_into_segments(payload.text)

    if not raw_segments:
        raise HTTPException(
            status_code=400,
            detail="Please enter some sentences to check.",
        )

    results = []
    word_totals = {}
    segment_totals = {}
    total_words = 0

    for seg in raw_segments:
        cleaned = clean_function(seg)
        if not cleaned:
            continue

        word_count = len(cleaned.split())
        probs = predict_probs(cleaned)

        top_idx = int(np.argmax(probs))
        raw_lang = model.classes_[top_idx]
        language = LABEL_FIX.get(raw_lang, raw_lang)
        confidence = round(float(probs[top_idx]) * 100, 1)

        results.append(
            {
                "text": seg,
                "language": language,
                "confidence": confidence,
                "word_count": word_count,
            }
        )

        word_totals[language] = word_totals.get(language, 0) + word_count
        segment_totals[language] = segment_totals.get(language, 0) + 1
        total_words += word_count

    if not results:
        raise HTTPException(
            status_code=400,
            detail="Please enter words we can read — links and numbers alone can't be checked.",
        )

    # Weight percentages by word count (more accurate than counting sentences equally)
    breakdown = [
        {
            "language": lang,
            "percentage": round((words / total_words) * 100, 1),
            "words": words,
            "segments": segment_totals[lang],
        }
        for lang, words in word_totals.items()
    ]
    breakdown.sort(key=lambda item: item["percentage"], reverse=True)

    summary = " · ".join(
        f"{round(item['percentage'])}% {item['language']}" for item in breakdown
    )

    return {
        "segments": results,
        "breakdown": breakdown,
        "is_mixed": len(breakdown) > 1,
        "summary": summary,
    }

class BatchRequest(BaseModel):
    lines: list[str]


@app.post("/predict-batch")
def predict_batch(payload: BatchRequest):
    cleaned_lines = [line.strip() for line in payload.lines if line and line.strip()]

    if not cleaned_lines:
        raise HTTPException(
            status_code=400,
            detail="Please paste at least one line to check.",
        )

    if len(cleaned_lines) > 200:
        raise HTTPException(
            status_code=400,
            detail="Please check up to 200 lines at a time.",
        )

    results = []
    counts = {}

    for idx, line in enumerate(cleaned_lines, start=1):
        cleaned = clean_function(line)
        if not cleaned:
            results.append(
                {
                    "row": idx,
                    "text": line,
                    "language": "Unknown",
                    "confidence": 0.0,
                }
            )
            continue

        probs = predict_probs(cleaned)
        top_idx = int(np.argmax(probs))
        raw_lang = model.classes_[top_idx]
        language = LABEL_FIX.get(raw_lang, raw_lang)
        confidence = round(float(probs[top_idx]) * 100, 1)

        results.append(
            {
                "row": idx,
                "text": line,
                "language": language,
                "confidence": confidence,
            }
        )
        counts[language] = counts.get(language, 0) + 1

    summary = [
        {"language": lang, "count": count}
        for lang, count in sorted(counts.items(), key=lambda x: x[1], reverse=True)
    ]

    return {
        "total": len(results),
        "results": results,
        "summary": summary,
    }

