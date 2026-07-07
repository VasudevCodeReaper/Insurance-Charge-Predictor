# 🏥 Insurance Charge Predictor

<div align="center">

### Predict Medical Insurance Charges Using Machine Learning

A Flask-based web application that estimates an individual's medical insurance charges using a **Linear Regression** model trained on demographic and lifestyle data.

**Live Demo:** https://insurance-charge-predictor-cfi3.onrender.com

</div>

---

## 📖 Overview

Insurance premiums are influenced by several personal and health-related factors. This project leverages **Machine Learning** to estimate medical insurance charges based on user inputs such as age, gender, BMI, number of children, smoking status, and region.

The application follows an end-to-end Machine Learning workflow—from data preprocessing and feature engineering to model deployment—allowing users to receive predictions through an interactive web interface.

---

## ✨ Features

- 📊 Predicts insurance charges in real time
- 🧹 Data preprocessing and feature engineering
- ⚙️ Numerical feature scaling using StandardScaler
- 🤖 Linear Regression model trained using Scikit-learn
- 🌐 Responsive web interface built with HTML & CSS
- 🚀 Flask backend for prediction serving
- ☁️ Deployed on Render

---

## 📊 Model Performance

| Metric | Value |
|--------|-------|
| Algorithm | Linear Regression |
| R² Score | **0.80** |
| Deployment | Render |
| Backend | Flask |
| Frontend | HTML, CSS |

---

## 🧠 Features Used

The model predicts insurance charges using the following features:

- Age
- Gender
- BMI
- Number of Children
- Smoking Status
- Region

---

## 🛠️ Tech Stack

### Machine Learning
- Python
- Scikit-learn
- NumPy

### Backend
- Flask
- Gunicorn

### Frontend
- HTML5
- CSS3

### Deployment
- Render

---

## 📂 Project Structure

```text
Insurance-Charge-Predictor/
│
├── templates/
│   └── index.html
│
├── app.py
├── model.pkl
├── scaler.pkl
├── requirements.txt
├── .gitignore
├── LICENSE
└── README.md
```

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/VasudevCodeReaper/Insurance-Charge-Predictor.git
```

### 2. Navigate into the project

```bash
cd Insurance-Charge-Predictor
```

### 3. Create a virtual environment

```bash
python -m venv myenv
```

### 4. Activate the virtual environment

#### Windows

```bash
myenv\Scripts\activate
```

#### Linux/macOS

```bash
source myenv/bin/activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the Flask application

```bash
python app.py
```

Visit

```
http://127.0.0.1:5000
```

---

## 🌐 Live Demo

The application is deployed on Render.

**https://insurance-charge-predictor-cfi3.onrender.com**

> **Note:** The free Render instance may take 30–60 seconds to wake up after inactivity.

---

## 📸 Application Preview

> Add screenshots of your application here.

Example:

```
images/
├── homepage.png
└── prediction.png
```

```markdown
![Home Page](images/homepage.png)

![Prediction](images/prediction.png)
```

---

## 🔮 Future Improvements

- Implement Random Forest and XGBoost models for comparison
- Improve prediction accuracy through advanced feature engineering
- Add graphical data visualizations
- Containerize the application using Docker
- Store prediction history in a database
- Implement user authentication

---

## 🤝 Contributing

Contributions are welcome.

If you would like to improve this project:

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Vasudev Varshney**

- GitHub: https://github.com/VasudevCodeReaper
- LinkedIn: *(Add your LinkedIn profile here)*

---

## ⭐ If you found this project useful

Consider giving the repository a **Star ⭐**.

It helps others discover the project and supports future development.
