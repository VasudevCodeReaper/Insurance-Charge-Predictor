from flask import Flask, render_template, request
import pickle
import numpy as np

app = Flask(__name__)

# Load model and scaler
with open("model.pkl", "rb") as file:
    model = pickle.load(file)

with open("scaler.pkl", "rb") as file:
    scaler = pickle.load(file)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():

    # Raw inputs
    age = float(request.form["age"])
    gender = request.form["gender"]
    bmi = float(request.form["bmi"])
    children = float(request.form["children"])
    smoker = request.form["smoker"]
    region = request.form["region"]

    # Encode categorical variables
    is_female = 1 if gender == "Female" else 0
    is_smoker = 1 if smoker == "Yes" else 0
    region_southeast = 1 if region == "Southeast" else 0

    # Scale numerical features
    scaled_features = scaler.transform([[age, bmi, children]])

    age_scaled = scaled_features[0][0]
    bmi_scaled = scaled_features[0][1]
    children_scaled = scaled_features[0][2]

    # Final feature vector
    features = np.array([[
        age_scaled,
        is_female,
        bmi_scaled,
        children_scaled,
        is_smoker,
        region_southeast
    ]])

    prediction = model.predict(features)[0]

    return render_template(
        "index.html",
        prediction_text=f"Estimated Insurance Charges: ₹ {prediction:,.2f}"
    )


if __name__ == "__main__":
    app.run(debug=True)