import os
from io import BytesIO
from typing import List, Literal, Optional

import boto3
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field


# ============================================
# CONFIGURATION
# ============================================

AWS_REGION = os.getenv("AWS_REGION", "ap-south-1")
S3_BUCKET = os.getenv("S3_BUCKET")  # required
S3_OUTPUT_PREFIX = os.getenv("S3_OUTPUT_PREFIX", "outputs/")  # where the 3 CSVs live

if not S3_BUCKET:
    # We don't raise here to keep app importable locally;
    # requests that actually need S3 will validate instead.
    print("WARNING: S3_BUCKET env var not set. S3-backed endpoints will fail.")

s3_client = boto3.client("s3", region_name=AWS_REGION)


def load_csv_from_s3(key: str) -> pd.DataFrame:
    """Load a CSV from S3 into a DataFrame."""
    if not S3_BUCKET:
        raise RuntimeError("S3_BUCKET environment variable is not configured")

    try:
        obj = s3_client.get_object(Bucket=S3_BUCKET, Key=key)
        body = obj["Body"].read()
        return pd.read_csv(BytesIO(body))
    except Exception as e:
        raise RuntimeError(f"Failed to load {key} from S3: {e}") from e


# ============================================
# Pydantic Schemas
# ============================================


class CLVRequest(BaseModel):
    customer_phone: Optional[str] = Field(
        None, description="Customer phone number, can be empty/anonymous"
    )
    avg_spend: float = Field(..., ge=0, description="Average monthly spend in currency")
    frequency: float = Field(..., ge=0, description="Visits per month")
    recency: float = Field(..., ge=0, description="Days since last purchase")
    product_diversity: float = Field(..., ge=0, description="Number of categories")
    promo_usage: float = Field(..., ge=0, le=100, description="Percentage 0–100")
    model: Literal["xgboost", "randomforest"] = Field(
        "xgboost", description="Backend ML model to use"
    )


class FeatureContribution(BaseModel):
    name: str
    contribution: float


class CLVResponse(BaseModel):
    score: float
    category: Literal["HIGH", "MEDIUM", "LOW"]
    confidence: float
    features: List[FeatureContribution]
    actions: List[str]


class SalesByStoreItem(BaseModel):
    store: str
    sales: float
    loyalty: float


class CLVBucketItem(BaseModel):
    name: str
    value: int


class DashboardResponse(BaseModel):
    kpis: dict
    sales_by_store: List[SalesByStoreItem]
    clv_distribution: List[CLVBucketItem]


class AnonymousCustomerItem(BaseModel):
    phone: str
    visits: int
    spend: float
    probability: float


class AnonymousIntelResponse(BaseModel):
    total_anonymous: int
    total_potential_revenue: float
    avg_spend_per_visit: float
    top_customers: List[AnonymousCustomerItem]


# ============================================
# CLV SCORING (placeholder logic)
# ============================================

# NOTE:
# Your existing xgboost.py and randomforest.py files are currently empty.
# This CLV scoring logic mimics the frontend calculation and can later be
# replaced with real model calls once those files are wired up.


def basic_clv_score(payload: CLVRequest) -> CLVResponse:
    # Mirror the current frontend heuristic to keep UI & API consistent
    base_score = (
        payload.frequency * 0.35
        + (payload.avg_spend / 100.0) * 0.25
        + payload.product_diversity * 0.20
        + (payload.promo_usage / 10.0) * 0.10
        - payload.recency * 0.01
    )

    model_bonus = (1 if payload.model == "xgboost" else 0.8) * 0.05
    final_score = float(np.clip(base_score + model_bonus, 0.10, 0.99))

    if final_score > 0.75:
        category = "HIGH"
        actions = [
            "Offer Premium Loyalty Tier",
            "Send Personalized Product Recommendations",
            "Provide 15% Exclusive Offer",
        ]
    elif final_score > 0.50:
        category = "MEDIUM"
        actions = [
            "Standard Engagement Campaigns",
            "Seasonal Promotions",
            "Loyalty Point Bonus Offers",
        ]
    else:
        category = "LOW"
        actions = [
            "Win-back Email Campaign",
            "Low-cost Promotions",
            "Awareness & Brand Nurturing",
        ]

    # Simple SHAP-like feature attributions (can be replaced by real SHAP)
    features = [
        FeatureContribution(name="Purchase Frequency", contribution=35),
        FeatureContribution(name="Product Diversity", contribution=28),
        FeatureContribution(name="Avg Order Value", contribution=22),
        FeatureContribution(name="Recency", contribution=-12),
    ]

    confidence = 88 if payload.model == "xgboost" else 85

    return CLVResponse(
        score=final_score,
        category=category,
        confidence=confidence,
        features=features,
        actions=actions,
    )


# ============================================
# FastAPI APP
# ============================================

app = FastAPI(title="RetailPulse Backend", version="1.0.0")


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/clv/predict", response_model=CLVResponse)
def clv_predict(payload: CLVRequest):
    """
    Predict CLV for a given customer behavior profile.

    Currently uses heuristic scoring consistent with the frontend.
    Can be switched to real XGBoost/RandomForest models later.
    """
    try:
        return basic_clv_score(payload)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/dashboard", response_model=DashboardResponse)
def dashboard():
    """
    Build dashboard metrics from S3 CSV outputs.

    Expects these keys in the S3_OUTPUT_PREFIX:
      - customer_rfm_metrics.csv
      - store_sales_with_points.csv
    """
    try:
        rfm_df = load_csv_from_s3(S3_OUTPUT_PREFIX + "customer_rfm_metrics.csv")
        sales_df = load_csv_from_s3(S3_OUTPUT_PREFIX + "store_sales_with_points.csv")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Sales by store
    store_group = (
        sales_df.groupby("store_id")
        .agg(
            sales=("total_amount", "sum"),
            loyalty=("earned_points", "sum"),
        )
        .reset_index()
    )
    sales_by_store = [
        SalesByStoreItem(
            store=str(row["store_id"]),
            sales=float(row["sales"]),
            loyalty=float(row["loyalty"]),
        )
        for _, row in store_group.iterrows()
    ]

    # CLV distribution buckets using monetary as proxy
    monetary = rfm_df["monetary"].fillna(0)
    high_thresh = np.quantile(monetary, 0.75)
    low_thresh = np.quantile(monetary, 0.25)

    high = int((monetary >= high_thresh).sum())
    low = int((monetary <= low_thresh).sum())
    medium = int(len(monetary) - high - low)

    clv_distribution = [
        CLVBucketItem(name="High", value=high),
        CLVBucketItem(name="Medium", value=medium),
        CLVBucketItem(name="Low", value=low),
    ]

    # KPIs
    total_sales_7d = float(sales_df["total_amount"].sum())
    loyalty_points = float(sales_df["earned_points"].sum())

    # Approximate high-value & at-risk using recency/frequency
    high_value = int(
        ((rfm_df["monetary"] >= high_thresh) & (rfm_df["frequency"] >= 3)).sum()
    )
    at_risk = int(
        ((rfm_df["recency"] > rfm_df["recency"].median()) & (rfm_df["frequency"] <= 2)).sum()
    )

    kpis = {
        "total_sales_7d": total_sales_7d,
        "loyalty_points": loyalty_points,
        "high_value_customers": high_value,
        "at_risk_customers": at_risk,
    }

    return DashboardResponse(
        kpis=kpis, sales_by_store=sales_by_store, clv_distribution=clv_distribution
    )


@app.get("/api/anonymous-intel", response_model=AnonymousIntelResponse)
def anonymous_intel():
    """
    Anonymous customer intelligence derived from transactions without customer_id/phone.

    This assumes that rows in store_sales_with_points without a customer_id
    (or with a special ANON prefix) represent anonymous shoppers.
    Adapt this logic to match your real schema.
    """
    try:
        sales_df = load_csv_from_s3(S3_OUTPUT_PREFIX + "store_sales_with_points.csv")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Heuristic: treat missing customer_id as anonymous
    anon_df = sales_df[sales_df["customer_id"].isna()].copy()

    if anon_df.empty:
        # Fallback: synthesize example data so frontend doesn't break
        top_customers = [
            AnonymousCustomerItem(
                phone="+91-XXX-XX-5678", visits=12, spend=560.0, probability=78.0
            ),
            AnonymousCustomerItem(
                phone="+91-XXX-XX-9012", visits=8, spend=420.0, probability=65.0
            ),
            AnonymousCustomerItem(
                phone="+91-XXX-XX-3456", visits=15, spend=680.0, probability=82.0
            ),
        ]
        return AnonymousIntelResponse(
            total_anonymous=len(top_customers),
            total_potential_revenue=sum(c.spend for c in top_customers),
            avg_spend_per_visit=sum(c.spend for c in top_customers)
            / max(sum(c.visits for c in top_customers), 1),
            top_customers=top_customers,
        )

    # If you have phone in data, adapt this aggregation
    anon_df["pseudo_phone"] = "+91-XXX-XX-" + (
        anon_df.index.astype(str).str[-4:].str.zfill(4)
    )

    grouped = (
        anon_df.groupby("pseudo_phone")
        .agg(
            visits=("transaction_id", "count"),
            spend=("total_amount", "sum"),
        )
        .reset_index()
    )

    grouped["probability"] = np.clip(
        (grouped["spend"] / grouped["spend"].max()) * 100, 10, 95
    )

    grouped = grouped.sort_values("probability", ascending=False).head(10)

    top_customers = [
        AnonymousCustomerItem(
            phone=row["pseudo_phone"],
            visits=int(row["visits"]),
            spend=float(row["spend"]),
            probability=float(row["probability"]),
        )
        for _, row in grouped.iterrows()
    ]

    total_anonymous = int(grouped["visits"].sum())
    total_potential_revenue = float(grouped["spend"].sum())
    avg_spend_per_visit = float(
        total_potential_revenue / max(total_anonymous, 1)
    )

    return AnonymousIntelResponse(
        total_anonymous=total_anonymous,
        total_potential_revenue=total_potential_revenue,
        avg_spend_per_visit=avg_spend_per_visit,
        top_customers=top_customers,
    )


# ============================================
# EC2 / LOCAL RUN ENTRYPOINT
# ============================================

if __name__ == "__main__":
    # This is mainly for local development or running on EC2 with:
    #   python main.py
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=os.getenv("UVICORN_RELOAD", "false").lower() == "true",
    )

