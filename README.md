# The bill, please.

A year of medical costs, line by line on a receipt. **[Try it in your browser](https://vasudevcodereaper.github.io/Insurance-Charge-Predictor/)**

<a href="https://vasudevcodereaper.github.io/Insurance-Charge-Predictor/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/VasudevCodeReaper/Insurance-Charge-Predictor/main/docs/img/page.png">
    <img src="docs/img/film.webp" alt="A receipt prints a new line for smoking and the total jumps by 23,103 dollars">
  </picture>
</a>

A linear regression sounds like maths, but it's a price list. This one has seven prices, learned from 1,069 bills. Change something and the receipt prints what it costs.

## How good is it?

Checked on 268 people it had never seen:

| What was checked | Result |
|---|---|
| Differences between bills it explains | **81%** (R² 0.805) |
| Half of its estimates are within | $2,601 of the real bill |
| Average miss | $4,185 |

It has a blind spot: smokers with a BMI from 30. Their bills average $42,977, it says $33,682. Adding up prices can't tell that two risks make each other worse.

## How it works

- **The model** is a linear regression from scikit-learn, trained on the [Medical Cost dataset](https://www.kaggle.com/datasets/mirichoi0218/insurance): 1,337 made-up but realistic people in the US. All amounts are US dollars.
- **The page** needs only the seven prices. `export.py` undoes the scaling and writes them to `docs/model.js`. The rest is quantity × price, like on any receipt.
- **The API** in `app.py` answers the same question for other programs.

## Run it

Open `docs/index.html`, that's all. For the API:

```bash
pip install -r requirements.txt
```

```bash
python app.py
```

```bash
curl -X POST http://127.0.0.1:5000/predict -H "Content-Type: application/json" -d '{"age": 41, "bmi": 28, "children": 2, "gender": "Female", "smoker": "No", "region": "Southeast"}'
```

`python -m pytest` runs the tests, and `python measure.py insurance.csv` repeats the check above.

MIT licence, made by [Vasudev Varshney](https://vasudevcodereaper.github.io).
