import json
import re
from pathlib import Path

import pytest

from app import app, estimate, model, scaler
from export import prices

DOCS = Path(__file__).parent.parent/"docs"
PERSON = {"age": 41, "bmi": 28.06, "children": 2, "gender": "Female", "smoker": "No", "region": "Southeast"}


@pytest.fixture
def client():
    return app.test_client()


def test_answers_in_dollars(client):
    answer = client.post("/predict", json=PERSON)
    assert answer.status_code == 200
    assert answer.get_json()["dollars"] == pytest.approx(8397.66, abs=0.05)


def test_smoking_costs_more_than_anything_else():
    assert estimate({**PERSON, "smoker": "Yes"}) - estimate(PERSON) == pytest.approx(23103.44, abs=0.01)


def test_bmi_counts_in_whole_numbers_like_in_training():
    assert estimate({**PERSON, "bmi": 28}) == estimate({**PERSON, "bmi": 28.99}) < estimate({**PERSON, "bmi": 29})


def test_the_price_list_gives_the_same_answers():
    # the website adds up these prices instead of loading the model
    price = prices(model, scaler)
    for age, bmi, children, gender, smoker, region in [
        (18, 16, 0, "Male", "No", "Northwest"), (64, 53, 5, "Female", "Yes", "Southeast"), (41, 28, 2, "Female", "No", "Southwest"),
    ]:
        total = price["start"] + age * price["age"] + bmi * price["bmi"] + children * price["children"]
        total += price["smoker"] * (smoker == "Yes") + price["female"] * (gender == "Female") + price["southeast"] * (region == "Southeast")
        person = {"age": age, "bmi": bmi, "children": children, "gender": gender, "smoker": smoker, "region": region}
        assert total == pytest.approx(estimate(person), abs=0.001)


def test_the_page_uses_this_model():
    exported = json.loads((DOCS/"model.js").read_text().split("const PRICES = ")[1].rstrip(";\n"))
    assert exported == prices(model, scaler), "run python export.py"


def test_wrong_input_is_refused(client):
    for wrong in ({"age": -1}, {"bmi": "nan"}, {"children": None}, {"region": "Mars"}):
        assert client.post("/predict", json={**PERSON, **wrong}).status_code == 400
    missing = client.post("/predict", json={"age": 30})
    assert missing.status_code == 400 and "bmi is missing" in missing.get_json()["error"]
    assert client.post("/predict", data="hello").status_code == 400


def test_the_page_has_all_its_files(client):
    page = client.get("/").get_data(as_text=True)
    style = (DOCS/"style.css").read_text()
    files = re.findall(r'(?:src|href)="([\w./-]+\.\w+)"', page) + re.findall(r"url\((fonts/[\w.-]+)\)", style)
    assert "model.js" in files and "fonts/fraunces.woff2" in files
    for file in files:
        assert client.get(f"/{file}").status_code == 200, file
