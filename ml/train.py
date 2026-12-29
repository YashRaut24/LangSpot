from pathlib import Path
from pickle import dump
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
from preprocess import clean_function

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_DIR = BASE_DIR / "model"

data = pd.read_csv(DATA_DIR / "Code_0.csv")

# Optional: merge exported feedback corrections if you downloaded them
corrections_path = DATA_DIR / "langspot_corrections.csv"
if corrections_path.exists():
    extra = pd.read_csv(corrections_path)
    data = pd.concat([data, extra], ignore_index=True)
    print(f"Merged {len(extra)} user correction(s).")

# Normalize dataset label typos so word & char models share clean labels
data["Language"] = data["Language"].replace(
    {
        "Portugeese": "Portuguese",
        "Sweedish": "Swedish",
    }
)
data["clean_text"] = data["Text"].apply(clean_function)

# Split FIRST (prevents data leakage into vocabulary)
X_train_raw, X_test_raw, y_train, y_test = train_test_split(
    data["clean_text"],
    data["Language"],
    test_size=0.2,
    random_state=0,
    stratify=data["Language"],
)

# 1. Whole-word model (powers Clue-Word Highlighter + 30% of blend)
word_cv = CountVectorizer()
X_train_word = word_cv.fit_transform(X_train_raw)
X_test_word = word_cv.transform(X_test_raw)

word_model = MultinomialNB()
word_model.fit(X_train_word, y_train)

# 2. Character n-gram model (2–4 char chunks inside word boundaries)
char_cv = CountVectorizer(analyzer="char_wb", ngram_range=(2, 4))
X_train_char = char_cv.fit_transform(X_train_raw)
X_test_char = char_cv.transform(X_test_raw)

char_model = MultinomialNB(alpha=0.5)
char_model.fit(X_train_char, y_train)

# Compare Before (Word only) vs After (Char + Word Blend)
word_probs = word_model.predict_proba(X_test_word)
char_probs = char_model.predict_proba(X_test_char)
blend_probs = 0.7 * char_probs + 0.3 * word_probs

word_preds = word_model.predict(X_test_word)
char_preds = char_model.predict(X_test_char)
blend_preds = word_model.classes_[blend_probs.argmax(axis=1)]

print("\n=== Full Test Set Accuracy ===")
print(f"Before (Word only):        {accuracy_score(y_test, word_preds) * 100:.2f}%")
print(f"Char n-gram (2-4) only:    {accuracy_score(y_test, char_preds) * 100:.2f}%")
print(f"After (70% Char + 30% W):  {accuracy_score(y_test, blend_preds) * 100:.2f}%")

# Short 1-2 word & typo stress test
short_tests = [
    ("bonjur", "French"),
    ("merci beaucoup", "French"),
    ("holaa amigo", "Spanish"),
    ("muchas gracias", "Spanish"),
    ("obrigado", "Portuguese"),
    ("bom dia", "Portuguese"),
    ("ciao bella", "Italian"),
    ("grazie mille", "Italian"),
    ("guten tag", "German"),
    ("dankeschon", "German"),
    ("dank u", "Dutch"),
    ("goedemorgen", "Dutch"),
    ("hej hej", "Swedish"),
    ("tack sa mycket", "Swedish"),
    ("god dag", "Danish"),
    ("mange tak", "Danish"),
    ("merhaba", "Turkish"),
    ("tesekkurler", "Turkish"),
    ("thx bro", "English"),
    ("good mornng", "English"),
]

short_texts = [clean_function(t) for t, _ in short_tests]
short_labels = [lang for _, lang in short_tests]

s_word_p = word_model.predict_proba(word_cv.transform(short_texts))
s_char_p = char_model.predict_proba(char_cv.transform(short_texts))
s_blend_p = 0.7 * s_char_p + 0.3 * s_word_p

s_word_acc = accuracy_score(short_labels, word_model.classes_[s_word_p.argmax(axis=1)])
s_blend_acc = accuracy_score(short_labels, word_model.classes_[s_blend_p.argmax(axis=1)])

print("\n=== Short Text & Typo Test (20 phrases) ===")
print(f"Before (Word only):        {s_word_acc * 100:.1f}%")
print(f"After (70% Char + 30% W):  {s_blend_acc * 100:.1f}%")

print("\n=== Detailed Report (Blended Model) ===")
print(classification_report(y_test, blend_preds))

# Save all 4 artifacts
MODEL_DIR.mkdir(parents=True, exist_ok=True)
with open(MODEL_DIR / "CountVector1.pkl", "wb") as f:
    dump(word_cv, f)
with open(MODEL_DIR / "LangModel.pkl", "wb") as f:
    dump(word_model, f)
with open(MODEL_DIR / "CharVector.pkl", "wb") as f:
    dump(char_cv, f)
with open(MODEL_DIR / "CharLangModel.pkl", "wb") as f:
    dump(char_model, f)

print("All models saved cleanly to ml/model/")