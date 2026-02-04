import pandas as pd
import numpy as np
from datetime import datetime

# ===============================
# PATH CONFIGURATION
# ===============================
DATA_PATH = "data/cleaned/"
OUTPUT_PATH = "outputs/"

# ===============================
# LOAD DATA
# ===============================
customer_details = pd.read_csv(DATA_PATH + "customer_details.csv")
store_sales = pd.read_csv(DATA_PATH + "store_sales_header.csv")
loyalty_rules = pd.read_csv(DATA_PATH + "loyalty_rules.csv")

# ===============================
# PREPARE DATA
# ===============================
store_sales["transaction_date"] = pd.to_datetime(store_sales["transaction_date"])
today = store_sales["transaction_date"].max()

# Use first (active) loyalty rule
rule = loyalty_rules.iloc[0]
points_per_unit = rule["points_per_unit_spend"]
min_threshold = rule["min_spend_threshold"]
bonus_points = rule["bonus_points"]

# ===============================
# CALCULATE LOYALTY POINTS
# ===============================
def calculate_points(amount):
    if amount >= min_threshold:
        return (amount * points_per_unit) + bonus_points
    else:
        return amount * points_per_unit

store_sales["earned_points"] = store_sales["total_amount"].apply(calculate_points)

# ===============================
# UPDATE CUSTOMER LOYALTY BALANCE
# ===============================
points_summary = (
    store_sales.groupby("customer_id")["earned_points"]
    .sum()
    .reset_index()
)

customer_details = customer_details.merge(
    points_summary,
    on="customer_id",
    how="left"
)

customer_details["earned_points"] = customer_details["earned_points"].fillna(0)
customer_details["total_loyalty_points"] += customer_details["earned_points"]

# ===============================
# CALCULATE RFM METRICS
# ===============================
rfm = store_sales.groupby("customer_id").agg({
    "transaction_date": lambda x: (today - x.max()).days,
    "transaction_id": "count",
    "total_amount": "sum"
}).reset_index()

rfm.columns = ["customer_id", "recency", "frequency", "monetary"]

# ===============================
# MERGE RFM WITH CUSTOMER DATA
# ===============================
customer_rfm = customer_details.merge(
    rfm,
    on="customer_id",
    how="left"
)

# ===============================
# SAVE OUTPUTS
# ===============================
customer_rfm.to_csv(OUTPUT_PATH + "customer_rfm_metrics.csv", index=False)
customer_details.to_csv(OUTPUT_PATH + "customer_details_updated.csv", index=False)
store_sales.to_csv(OUTPUT_PATH + "store_sales_with_points.csv", index=False)

print("Pipeline executed successfully ✅")
