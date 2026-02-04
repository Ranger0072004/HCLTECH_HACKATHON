import pandas as pd
import numpy as np
import xgboost as xgb
from pathlib import Path
from typing import Tuple

from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from scipy.stats import spearmanr


DEFAULT_DATA_PATH = Path("clv_ml_features.csv")
TARGET_COL = "future_6m_spend"
ID_COL = "customer_id"
CAT_COLS = ["loyalty_status"]


def load_data(csv_path: Path = DEFAULT_DATA_PATH) -> Tuple[pd.DataFrame, pd.Series, pd.DataFrame]:
  """
  Load CLV feature dataset and return:
    - X (encoded features)
    - y (target)
    - original df (with customer_id etc.)
  """
  df = pd.read_csv(csv_path)

  X = df.drop(columns=[ID_COL, TARGET_COL])
  y = df[TARGET_COL]

  # One-hot encode loyalty_status, drop first level
  X = pd.get_dummies(X, columns=CAT_COLS, drop_first=True)

  return X, y, df


def train_model(
  X: pd.DataFrame,
  y: pd.Series,
  *,
  test_size: float = 0.2,
  random_state: int = 42
) -> Tuple[xgb.XGBRegressor, pd.DataFrame, pd.Series, pd.Series]:
  """
  Train an XGBoost regressor and return:
    - fitted model
    - X_test
    - y_test
    - y_pred (predictions on X_test)
  """
  X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=test_size, random_state=random_state
  )

  model = xgb.XGBRegressor(
    n_estimators=500,
    learning_rate=0.05,
    max_depth=5,
    subsample=0.8,
    colsample_bytree=0.8,
    objective="reg:squarederror",
    random_state=random_state,
    n_jobs=-1,
  )

  model.fit(X_train, y_train)
  y_pred = model.predict(X_test)

  return model, X_test, y_test, y_pred


def evaluate_model(y_test: pd.Series, y_pred: np.ndarray) -> dict:
  """
  Compute regression metrics and print them.
  Returns a dict with all metrics.
  """
  mae = mean_absolute_error(y_test, y_pred)
  rmse = np.sqrt(mean_squared_error(y_test, y_pred))
  r2 = r2_score(y_test, y_pred)
  spearman_corr, _ = spearmanr(y_test, y_pred)

  print(f"MAE                : {mae:.2f}")
  print(f"RMSE               : {rmse:.2f}")
  print(f"R² Score           : {r2:.3f}")
  print(f"Spearman Rank Corr : {spearman_corr:.3f}")

  return {
    "mae": mae,
    "rmse": rmse,
    "r2": r2,
    "spearman_corr": spearman_corr,
  }


def compute_clv_scores(model: xgb.XGBRegressor, X: pd.DataFrame, df: pd.DataFrame) -> pd.DataFrame:
  """
  Use the trained model to compute:
    - predicted_future_spend
    - clv_potential_score (0–100, min–max scaled)

  Returns a DataFrame with:
    customer_id, predicted_future_spend, clv_potential_score
  """
  preds = model.predict(X)

  tmp = df.copy()
  tmp["predicted_future_spend"] = preds

  min_val = tmp["predicted_future_spend"].min()
  max_val = tmp["predicted_future_spend"].max()
  tmp["clv_potential_score"] = (
    (tmp["predicted_future_spend"] - min_val) / (max_val - min_val)
  ) * 100

  final_output = tmp[[ID_COL, "predicted_future_spend", "clv_potential_score"]].sort_values(
    "clv_potential_score", ascending=False
  )

  return final_output


def run_pipeline(csv_path: Path = DEFAULT_DATA_PATH) -> pd.DataFrame:
  """
  Convenience helper to run the full XGBoost CLV pipeline:
    1. Load data
    2. Train model
    3. Evaluate model
    4. Compute CLV scores for all customers

  Returns the final_output DataFrame.
  """
  X, y, df = load_data(csv_path)
  model, X_test, y_test, y_pred = train_model(X, y)
  _ = evaluate_model(y_test, y_pred)
  final_output = compute_clv_scores(model, X, df)
  return final_output


if __name__ == "__main__":
  # When run as a script, execute the full pipeline and preview the top rows.
  output = run_pipeline()
  print(output.head())

