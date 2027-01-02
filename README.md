# 🏡 HOMESCAPE — California Housing Price Prediction

An end-to-end Machine Learning web application that predicts median house values in California based on property characteristics.



**Live Website:** https://homescape-frontend.onrender.com

**Backend API:** https://california-housing-price-prediction-gt4v.onrender.com

## 📌 About the Project

HOMESCAPE is an interactive housing price prediction platform built using Machine Learning, FastAPI, and React.

Users can enter property details such as location, median income, housing age, population, and ocean proximity to receive an estimated property value.

## ✨ Features

- Machine Learning-based house price prediction.
- Interactive property input interface.
- California Housing dataset with 20,640 records.
- Data preprocessing and feature transformation.
- FastAPI backend integration.
- Responsive React frontend.
- Live deployment on Render.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn

**Machine Learning**
- Scikit-learn
- Pandas
- NumPy
- Joblib

**Tools & Deployment**
- Git & GitHub
- Render

## 🧠 Machine Learning Workflow

1. Data Collection
2. Exploratory Data Analysis (EDA)
3. Data Preprocessing
4. Feature Engineering
5. Model Training
6. Model Evaluation
7. Model Serialization
8. API Development
9. Frontend Integration
10. Cloud Deployment

## 📂 Project Structure

```text
California-Housing-Price-Prediction/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   └── package.json
├── best_housing_model.pkl
├── housing_preprocessor.pkl
├── housing.csv
├── requirements.txt
└── README.md
```

## ⚙️ Run Locally

**Clone the repository**

```bash
git clone https://github.com/atharvapatil1710-create/California-Housing-Price-Prediction.git
cd California-Housing-Price-Prediction
```

**Install backend dependencies**

```bash
pip install -r requirements.txt
```

**Start the backend**

```bash
uvicorn backend.main:app --reload
```

**Start the frontend**

```bash
cd frontend
npm install
npm run dev
```

## 🔗 API Endpoints

| Endpoint | Description |
|---|---|
| `/` | API status |
| `/health` | Health check |
| `/predict` | House price prediction |
| `/analytics` | Housing analytics |
| `/properties` | Property information |
| `/map-data` | Map data |

**API Documentation:** https://california-housing-price-prediction-gt4v.onrender.com/docs

## 👨‍💻 Author

**Atharva Patil**

BE Computer Engineering

GitHub: https://github.com/atharvapatil1710-create

---

*Developed as an end-to-end Machine Learning project for educational and demonstration purposes. Predictions are model-generated estimates, not formal property valuations.*
