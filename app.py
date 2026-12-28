"""
Shows the page in docs/ and answers the same question as an API.

python app.py, then open http://127.0.0.1:5000
"""
import math
import pickle
from pathlib import Path

import pandas as pd
from flask import Flask, jsonify, request

HERE = Path(__file__).parent

NUMBERS = {"age": (0, 120), "bmi": (5, 100), "children": (0, 20)}
CHOICES = {
    "gender": ["Male", "Female"],
    "smoker": ["No", "Yes"],
    "region": ["Northeast", "Northwest", "Southeast", "Southwest"],
}

app = Flask(__name__, static_folder="docs", static_url_path="")
model = pickle.loads((HERE/"model.pkl").read_bytes())
scaler = pickle.loads((HERE/"scaler.pkl").read_bytes())


def estimate(person):
    """A year of medical costs in US dollars."""
    numbers = {}
    for name, (low, high) in NUMBERS.items():
        numbers[name] = float(person[name])
        if not low <= numbers[name] <= high:
            raise ValueError(f"{name} must be between {low} and {high}")
    for name, options in CHOICES.items():
        if person[name] not in options:
            raise ValueError(f"{name} must be one of: {', '.join(options)}")

    numbers["bmi"] = math.floor(numbers["bmi"])  # the model was trained on whole numbers
    row = pd.DataFrame(scaler.transform(pd.DataFrame([numbers])), columns=list(numbers))
    row["is_female"] = int(person["gender"] == "Female")
    row["is_smoker"] = int(person["smoker"] == "Yes")
    row["region_southeast"] = int(person["region"] == "Southeast")
    return float(model.predict(row[model.feature_names_in_])[0])


@app.get("/")
def page():
    return app.send_static_file("index.html")


@app.post("/predict")
def predict():
    person = request.get_json(silent=True)
    if not isinstance(person, dict):
        return jsonify(error="send the person as JSON"), 400
    try:
        dollars = estimate(person)
    except KeyError as missing:
        return jsonify(error=f"{missing.args[0]} is missing"), 400
    except (TypeError, ValueError) as wrong:
        return jsonify(error=str(wrong)), 400
    return jsonify(dollars=round(dollars, 2))


if __name__ == "__main__":
    app.run()
