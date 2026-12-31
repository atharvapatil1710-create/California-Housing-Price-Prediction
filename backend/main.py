
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import pandas as pd
import joblib

# --------------------------------------------------
# PATH CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "best_housing_model.pkl"
PREPROCESSOR_PATH = BASE_DIR / "housing_preprocessor.pkl"
DATASET_PATH = BASE_DIR / "housing.csv"

# --------------------------------------------------
# LOAD ML FILES
# --------------------------------------------------

for file_path in [MODEL_PATH, PREPROCESSOR_PATH, DATASET_PATH]:
    if not file_path.exists():
        raise FileNotFoundError(
            f"Required project file not found: {file_path}"
        )

model = joblib.load(MODEL_PATH)
preprocessor = joblib.load(PREPROCESSOR_PATH)
df = pd.read_csv(DATASET_PATH)

# --------------------------------------------------
# APP CONFIGURATION
# --------------------------------------------------

app = FastAPI(
    title="HOMESCAPE Intelligence API",
    description="California Housing Analytics and ML Prediction API",
    version="3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

CATEGORIES = [
    "<1H OCEAN",
    "INLAND",
    "ISLAND",
    "NEAR BAY",
    "NEAR OCEAN",
]

# --------------------------------------------------
# PREDICTION INPUT
# --------------------------------------------------

class HouseData(BaseModel):
    longitude: float
    latitude: float
    housing_median_age: float
    total_rooms: float
    total_bedrooms: float
    population: float
    households: float
    median_income: float
    ocean_proximity: str

# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def clean_records(data):
    return (
        data.astype(object)
        .where(pd.notna(data), None)
        .to_dict(orient="records")
    )

# --------------------------------------------------
# HOME / HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "HOMESCAPE Intelligence API is running!",
        "version": "3.0",
        "dataset_records": len(df),
        "status": "online",
    }

@app.get("/health")
def health():
    return {
        "status": "online",
        "model_loaded": model is not None,
        "dataset_loaded": df is not None,
    }

# --------------------------------------------------
# PRICE PREDICTION
# --------------------------------------------------

@app.post("/predict")
def predict_price(data: HouseData):
    house_data = pd.DataFrame([data.model_dump()])

    prepared_data = preprocessor.transform(house_data)
    prediction = model.predict(prepared_data)

    return {
        "predicted_price": round(float(prediction[0]), 2),
        "currency": "USD",
    }

# --------------------------------------------------
# REAL DATASET ANALYTICS
# --------------------------------------------------

@app.get("/analytics")
def get_analytics():

    total_records = len(df)

    average_price = float(df["median_house_value"].mean())
    median_price = float(df["median_house_value"].median())
    average_income = float(df["median_income"].mean())

    category_summary = (
        df.groupby("ocean_proximity")
        .agg(
            property_count=("median_house_value", "count"),
            average_price=("median_house_value", "mean"),
            median_price=("median_house_value", "median"),
            average_income=("median_income", "mean"),
        )
        .reindex(CATEGORIES)
        .fillna(0)
        .reset_index()
        .rename(columns={"ocean_proximity": "category"})
    )

    category_summary = category_summary.round(2).to_dict(
        orient="records"
    )

    price_bins = [
        0, 100000, 200000, 300000,
        400000, 500000, float("inf")
    ]

    price_labels = [
        "Below $100K",
        "$100K–200K",
        "$200K–300K",
        "$300K–400K",
        "$400K–500K",
        "Above $500K",
    ]

    distribution = pd.cut(
        df["median_house_value"],
        bins=price_bins,
        labels=price_labels,
        right=False,
    )

    distribution_summary = (
        distribution.value_counts()
        .reindex(price_labels, fill_value=0)
        .reset_index()
    )

    distribution_summary.columns = ["price_range", "count"]

    return {
        "total_records": total_records,
        "average_price": round(average_price, 2),
        "median_price": round(median_price, 2),
        "average_income": round(average_income, 2),
        "categories": category_summary,
        "price_distribution": distribution_summary.to_dict(
            orient="records"
        ),
    }

# --------------------------------------------------
# CATEGORY-BASED PROPERTY EXPLORER
# --------------------------------------------------

@app.get("/properties")
def get_properties(
    category: str = Query(default="ALL"),
    limit: int = Query(default=12, ge=1, le=50),
):

    filtered = df.copy()

    if category != "ALL":
        if category not in CATEGORIES:
            return {
                "category": category,
                "count": 0,
                "properties": [],
            }

        filtered = filtered[
            filtered["ocean_proximity"] == category
        ]

    columns = [
        "longitude",
        "latitude",
        "housing_median_age",
        "total_rooms",
        "total_bedrooms",
        "population",
        "households",
        "median_income",
        "median_house_value",
        "ocean_proximity",
    ]

    selected = filtered[columns].dropna()

    if len(selected) > limit:
        selected = selected.sample(
            n=limit,
            random_state=42,
        )

    return {
        "category": category,
        "count": len(filtered),
        "properties": clean_records(selected),
    }

# --------------------------------------------------
# MAP DATA
# --------------------------------------------------

@app.get("/map-data")
def get_map_data(
    limit: int = Query(default=500, ge=1, le=2000),
):

    columns = [
        "longitude",
        "latitude",
        "median_house_value",
        "median_income",
        "ocean_proximity",
    ]

    selected = df[columns].dropna()

    if len(selected) > limit:
        selected = selected.sample(
            n=limit,
            random_state=42,
        )

    return {
        "total_points": len(selected),
        "points": clean_records(selected),
    }
