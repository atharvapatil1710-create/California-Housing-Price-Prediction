
import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import (
    StratifiedShuffleSplit,
    cross_val_score,
    GridSearchCV
)

from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer

from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor

from sklearn.metrics import mean_squared_error


# ==========================================
# 1. LOAD DATASET
# ==========================================

housing = pd.read_csv("housing.csv")

print("\nDATASET SHAPE:", housing.shape)


# ==========================================
# 2. STRATIFIED TRAIN-TEST SPLIT
# ==========================================

housing["income_cat"] = pd.cut(
    housing["median_income"],
    bins=[0.0, 1.5, 3.0, 4.5, 6.0, np.inf],
    labels=[1, 2, 3, 4, 5]
)

split = StratifiedShuffleSplit(
    n_splits=1,
    test_size=0.2,
    random_state=42
)

for train_index, test_index in split.split(
    housing, housing["income_cat"]
):
    strat_train_set = housing.loc[train_index].drop(
        "income_cat", axis=1
    )

    strat_test_set = housing.loc[test_index].drop(
        "income_cat", axis=1
    )


# ==========================================
# 3. FEATURES AND LABELS
# ==========================================

housing_labels = strat_train_set["median_house_value"].copy()

housing_features = strat_train_set.drop(
    "median_house_value", axis=1
)

test_labels = strat_test_set["median_house_value"].copy()

test_features = strat_test_set.drop(
    "median_house_value", axis=1
)


# ==========================================
# 4. NUMERICAL AND CATEGORICAL COLUMNS
# ==========================================

num_attribs = housing_features.drop(
    "ocean_proximity", axis=1
).columns.tolist()

cat_attribs = ["ocean_proximity"]


# ==========================================
# 5. NUMERICAL PIPELINE
# ==========================================

num_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])


# ==========================================
# 6. CATEGORICAL PIPELINE
# ==========================================

cat_pipeline = Pipeline([
    ("onehot", OneHotEncoder(handle_unknown="ignore"))
])


# ==========================================
# 7. COMPLETE PREPROCESSING PIPELINE
# ==========================================

full_pipeline = ColumnTransformer([
    ("num", num_pipeline, num_attribs),
    ("cat", cat_pipeline, cat_attribs)
])


housing_prepared = full_pipeline.fit_transform(
    housing_features
)

test_prepared = full_pipeline.transform(
    test_features
)


# ==========================================
# 8. COMPARE DIFFERENT ML MODELS
# ==========================================

models = {
    "Linear Regression": LinearRegression(),

    "Decision Tree": DecisionTreeRegressor(
        random_state=42
    ),

    "Random Forest": RandomForestRegressor(
        random_state=42
    )
}

print("\n========== MODEL COMPARISON ==========")

for name, model in models.items():

    model.fit(housing_prepared, housing_labels)

    predictions = model.predict(housing_prepared)

    rmse = np.sqrt(
        mean_squared_error(housing_labels, predictions)
    )

    print(f"{name} Training RMSE: ${rmse:,.2f}")


# ==========================================
# 9. CROSS VALIDATION
# ==========================================

print("\n========== CROSS VALIDATION ==========")

forest_model = RandomForestRegressor(
    random_state=42
)

scores = cross_val_score(
    forest_model,
    housing_prepared,
    housing_labels,
    scoring="neg_mean_squared_error",
    cv=5
)

rmse_scores = np.sqrt(-scores)

print("Cross Validation RMSE Scores:", rmse_scores)

print("Mean CV RMSE:", rmse_scores.mean())

print("Standard Deviation:", rmse_scores.std())


# ==========================================
# 10. HYPERPARAMETER TUNING
# ==========================================

print("\n========== HYPERPARAMETER TUNING ==========")

param_grid = [
    {
        "n_estimators": [50, 100],
        "max_features": [6, 8]
    },
    {
        "n_estimators": [100],
        "max_features": [6, 8],
        "max_depth": [10, 20]
    }
]

grid_search = GridSearchCV(
    RandomForestRegressor(random_state=42),
    param_grid,
    cv=5,
    scoring="neg_mean_squared_error",
    return_train_score=True,
    n_jobs=-1
)

grid_search.fit(
    housing_prepared,
    housing_labels
)

print("Best Parameters:", grid_search.best_params_)

print(
    "Best CV RMSE:",
    np.sqrt(-grid_search.best_score_)
)


# ==========================================
# 11. SELECT BEST MODEL
# ==========================================

final_model = grid_search.best_estimator_


# ==========================================
# 12. FINAL TEST EVALUATION
# ==========================================

print("\n========== FINAL TEST EVALUATION ==========")

final_predictions = final_model.predict(test_prepared)

final_mse = mean_squared_error(
    test_labels,
    final_predictions
)

final_rmse = np.sqrt(final_mse)

print("Final Test RMSE:", final_rmse)


# ==========================================
# 13. ACTUAL VS PREDICTED PRICES
# ==========================================

print("\n========== ACTUAL VS PREDICTED ==========")

comparison = pd.DataFrame({
    "Actual Price": test_labels.values[:10],
    "Predicted Price": final_predictions[:10]
})

print(comparison)


# ==========================================
# 14. SAVE MODEL AND PREPROCESSOR
# ==========================================

joblib.dump(final_model, "best_housing_model.pkl")

joblib.dump(full_pipeline, "housing_preprocessor.pkl")

print("\nModel saved successfully!")

print("Preprocessor saved successfully!")


# ==========================================
# 15. PREDICT A NEW HOUSE PRICE
# ==========================================

print("\n========== NEW HOUSE PREDICTION ==========")

new_house = pd.DataFrame([{
    "longitude": -122.23,
    "latitude": 37.88,
    "housing_median_age": 30,
    "total_rooms": 2000,
    "total_bedrooms": 400,
    "population": 1000,
    "households": 350,
    "median_income": 4.5,
    "ocean_proximity": "NEAR BAY"
}])

new_house_prepared = full_pipeline.transform(new_house)

new_prediction = final_model.predict(new_house_prepared)

print(
    "Predicted House Price: $",
    round(new_prediction[0], 2)
)

print("\nPROJECT COMPLETED SUCCESSFULLY!")

