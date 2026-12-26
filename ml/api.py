from pathlib import Path
from pickle import load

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

    return {
        "language": top["language"],
        "confidence": top["probability"],
        "cleaned_text": cleaned,
        "probabilities": scored[:], 
    }