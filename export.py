"""
Turns the trained model into a price list for the website, docs/model.js.

The model works with scaled numbers. Undoing the scaling gives a price per year of age,
per BMI point and per child, and moves everything else into the start value.

python export.py
"""
import json
import pickle
from pathlib import Path

HERE = Path(__file__).parent


def prices(model, scaler):
    weights = dict(zip(model.feature_names_in_, model.coef_))
    start = model.intercept_
    result = {}
    for name, mean, scale in zip(scaler.feature_names_in_, scaler.mean_, scaler.scale_):
        result[name] = weights[name] / scale
        start -= result[name] * mean
    result["smoker"] = weights["is_smoker"]
    result["female"] = weights["is_female"]
    result["southeast"] = weights["region_southeast"]
    result["start"] = start
    return {name: round(float(price), 6) for name, price in result.items()}


if __name__ == "__main__":
    model = pickle.loads((HERE/"model.pkl").read_bytes())
    scaler = pickle.loads((HERE/"scaler.pkl").read_bytes())
    text = f"// Made by export.py. This is the whole model.\nconst PRICES = {json.dumps(prices(model, scaler), indent=2)};\n"
    (HERE/"docs"/"model.js").write_text(text)
    print(text)
