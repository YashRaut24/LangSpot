from pathlib import Path
from pickle import load

import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from preprocess import clean_function

app = FastAPI(title="LangSpot ML API")

BASE_DIR = Path(__file__).resolve().parent

with open(BASE_DIR / "model" / "CountVector1.pkl", "rb") as f:
    cv = load(f)

with open(BASE_DIR / "model" / "LangModel.pkl", "rb") as f:
    model = load(f)

LABEL_FIX = {
    "Portugeese": "Portuguese",
    "Sweedish": "Swedish",
}

analyzer = cv.build_analyzer()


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


@app.post("/predict")
def predict_language(payload: TextRequest):
    cleaned = clean_function(payload.text)

    if not cleaned:
        raise HTTPException(
            status_code=400,
            detail="Please enter valid text (numbers, links, and HTML tags alone cannot be detected).",
        )

    vector = cv.transform([cleaned])
    probs = model.predict_proba(vector)[0]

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
