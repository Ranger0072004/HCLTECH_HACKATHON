# RetailPulse – Retail Loyalty & CLV Platform

RetailPulse is an end-to-end retail intelligence prototype that turns raw transactional data into actionable loyalty insights. It combines a Python data pipeline, ML-based CLV engines (XGBoost & Random Forest), a FastAPI backend, and a React dashboard frontend.

## 1. Project Structure

- `data/cleaned/`  
  Cleaned input CSVs used by the loyalty/RFM pipeline.

- `outputs/`  
  Generated CSV outputs that power the dashboard and anonymous intel:
  - `customer_rfm_metrics.csv`
  - `customer_details_updated.csv`
  - `store_sales_with_points.csv`

- `scripts/loyalty_rfm_pipeline.py`  
  Batch pipeline that:
  - Calculates loyalty points based on rules.
  - Computes RFM (Recency, Frequency, Monetary) metrics.
  - Writes updated customer and store-level outputs to `outputs/`.

- `xgboost.py` / `randomforest.py`  
  Customer Lifetime Value (CLV) regression models:
  - Load `clv_ml_features.csv`.
  - Train XGBoost or Random Forest regressors.
  - Evaluate with MAE, RMSE, R², Spearman.
  - Produce `predicted_future_spend` and `clv_potential_score` (0–100) per customer.

- `main.py`  
  FastAPI backend exposing:
  - `GET /health` – health check.
  - `POST /api/clv/predict` – CLV Engine (API for the React CLV form).
  - `GET /api/dashboard` – KPIs, sales by store, CLV distribution (from `outputs/` CSVs in S3).
  - `GET /api/anonymous-intel` – Anonymous shopper stats & top conversion opportunities.

- `requirements.txt`  
  Python dependencies for pipelines, models, and API.

> The React frontend (e.g. `App.js`) lives in a separate frontend project and calls this backend.

## 2. Python Environment Setup

```bash
python -m venv venv
venv\Scripts\activate  # Windows

pip install --upgrade pip
pip install -r requirements.txt
```

## 3. Running the Data Pipeline Locally

The loyalty/RFM pipeline reads from `data/cleaned/` and writes to `outputs/`.

```bash
python scripts/loyalty_rfm_pipeline.py
```

Outputs (used later by the backend/dashboard):
- `outputs/customer_rfm_metrics.csv`
- `outputs/customer_details_updated.csv`
- `outputs/store_sales_with_points.csv`

## 4. Training CLV Models Locally

Both CLV engines expect `clv_ml_features.csv` in the project root with:
- `customer_id`
- `future_6m_spend` (target)
- Features including `loyalty_status` (categorical) and numeric behavior features.

### XGBoost model

```bash
python xgboost.py
```

### Random Forest model

```bash
python randomforest.py
```

Each script:
- Trains the model.
- Prints MAE, RMSE, R², Spearman.
- Prints a preview of the final CLV scores table.

## 5. FastAPI Backend

### Configuration (Environment Variables)

The backend reads output CSVs from S3:

- `AWS_REGION` – e.g. `ap-south-1` (default).
- `S3_BUCKET` – S3 bucket where the CSVs are stored.
- `S3_OUTPUT_PREFIX` – prefix for outputs in S3, default: `outputs/`.

Expected objects in S3:
- `<S3_OUTPUT_PREFIX>/customer_rfm_metrics.csv`
- `<S3_OUTPUT_PREFIX>/store_sales_with_points.csv`

### Run Locally (Dev)

```bash
export AWS_REGION=ap-south-1
export S3_BUCKET=your-bucket-name
export S3_OUTPUT_PREFIX=outputs/

uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Test health:

```bash
curl http://localhost:8000/health
```

### Key Endpoints

- **Health**
  - `GET /health` → `{ "status": "ok" }`

- **CLV Engine**
  - `POST /api/clv/predict`
  - Request body:

    ```json
    {
      "customer_phone": "+91-XXXXX-XXXXX",
      "avg_spend": 500,
      "frequency": 8,
      "recency": 14,
      "product_diversity": 3,
      "promo_usage": 40,
      "model": "xgboost"
    }
    ```

  - Response fields match the React CLV UI:
    - `score` (0–1), `category` (`HIGH/MEDIUM/LOW`), `confidence`, `features`, `actions`.

- **Dashboard**
  - `GET /api/dashboard`
  - Returns:
    - `kpis`: total sales, loyalty points, high-value, at-risk.
    - `sales_by_store`: for the bar chart.
    - `clv_distribution`: for the CLV pie chart.

- **Anonymous Intel**
  - `GET /api/anonymous-intel`
  - Returns:
    - `total_anonymous`
    - `total_potential_revenue`
    - `avg_spend_per_visit`
    - `top_customers` (phone, visits, spend, probability).

## 6. React Frontend Integration (High-Level)

- The React app (e.g. `App.js`) calls this backend:
  - `POST /api/clv/predict` from the CLV form.
  - `GET /api/dashboard` to populate KPIs and charts.
  - `GET /api/anonymous-intel` for the Anonymous Intel page.
- Set `API_BASE` in the frontend to your backend URL, e.g.:

  ```javascript
  const API_BASE = "http://<EC2_PUBLIC_IP>:8000";
  ```

## 7. Deployment on AWS EC2 (Recommended)

1. Launch an EC2 instance (e.g. t3.medium, Ubuntu).
2. SSH into the instance and install system deps & Python.
3. Clone/copy this repo and create a virtualenv.
4. `pip install -r requirements.txt`.
5. Set environment variables (`AWS_REGION`, `S3_BUCKET`, `S3_OUTPUT_PREFIX`).
6. Run the API with Uvicorn or Gunicorn:

   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```

7. Expose port 8000 via security group or place Nginx/ALB in front.
8. Point the React app’s `API_BASE` to the EC2 public URL.

## 8. Future Improvements

- Persist and load trained CLV models (joblib) instead of retraining on every run.
- Use real SHAP values for explainable feature contributions.
- Add authentication + multi-tenant support.
- Extend API for segment-level CLV insights and campaign recommendations.

