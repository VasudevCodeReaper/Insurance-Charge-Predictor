"""
Checks the model on people it has never seen, and saves the result for the website in docs/test.js.

python measure.py insurance.csv

The data is "Medical Cost Personal Datasets" from Kaggle: 1,338 made-up people in the US,
first used in the book Machine Learning with R by Brett Lantz.
"""
import json
import sys
from pathlib import Path

import pandas as pd
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

from app import estimate

people = pd.read_csv(sys.argv[1]).drop_duplicates()

# the same split as in training, so these 268 are new to the model
_, new = train_test_split(people, test_size=0.2, random_state=42)
said = pd.Series([
    estimate({
        "age": person.age, "bmi": person.bmi, "children": person.children,
        "gender": person.sex.title(), "smoker": person.smoker.title(), "region": person.region.title(),
    }) for person in new.itertuples()
], index=new.index)
miss = (said - new.charges).abs()
print(f"{len(new)} new people, trained on {len(people) - len(new)}")
print(f"R2 {r2_score(new.charges, said):.3f}, half of the estimates within {miss.median():,.0f} dollars, average miss {mean_absolute_error(new.charges, said):,.0f}")
for name, group in {
    "do not smoke": new.smoker == "no",
    "smoke, BMI below 30": (new.smoker == "yes") & (new.bmi < 30),
    "smoke, BMI from 30": (new.smoker == "yes") & (new.bmi >= 30),
}.items():
    print(f"  {name}: {group.sum()} people, real {new.charges[group].mean():,.0f}, estimated {said[group].mean():,.0f}")

points = sorted([round(a), round(b), int(smoker == "yes"), int(bmi)] for a, b, smoker, bmi in zip(said, new.charges, new.smoker, new.bmi))
text = "// Made by measure.py for 268 people the model had never seen: [estimate, real bill, smokes, BMI]\n"
Path(__file__).with_name("docs").joinpath("test.js").write_text(text + f"const TEST = {json.dumps(points, separators=(',', ':'))};\n")
