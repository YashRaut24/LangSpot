from pickle import load
from preprocess import clean_function

f = open("model/CountVector1.pkl","rb")
cv = load(f)
f.close()

f = open("model/LangModel.pkl","rb")
model = load(f)
f.close()

text = input("Enter your text: ")
clean_text = clean_function(text)
vector_text = cv.transform([clean_text])

result = model.predict(vector_text)
print(result)