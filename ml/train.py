import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from pickle import dump
from preprocess import clean_function

data = pd.read_csv("data/Code_0.csv")

data["clean_text"] = data["Text"].apply(clean_function)


cv = CountVectorizer()
X = cv.fit_transform(data["clean_text"])
y = data["Language"]

x_train, x_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0
)

model = MultinomialNB()
model.fit(x_train, y_train)

dump(model, open("model/LangModel.pkl", "wb"))
dump(cv, open("model/CountVector1.pkl", "wb"))

print("Model Training Completed ")
print(classification_report(y_test, model.predict(x_test)))
