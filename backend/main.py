from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorClient
import pickle
import numpy as np
import os
from datetime import datetime

app = FastAPI(title="CLICS Loan Prediction API with MongoDB")

# --- CORS SETUP ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Production mein yahan specific React URL dalein (e.g., ["http://localhost:5173"])
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MONGO DB CONNECTION ---
MONGO_DETAILS = "mongodb://localhost:27017" # Apni Mongo URI yahan dalein
client = AsyncIOMotorClient(MONGO_DETAILS)
db = client.clics_db                     # Database Name
loan_collection = db.get_collection("loan_predictions") # Collection Name

# --- MODEL & SCALER LOADING (Absolute Paths) ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "loan_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "scaler.pkl")

with open(MODEL_PATH, "rb") as f:       
    model = pickle.load(f)

with open(SCALER_PATH, "rb") as f:
    scaler = pickle.load(f)

print("--- MODEL, SCALER & MONGODB INTEGRATED SUCCESSFULLY ---")

# --- PYDANTIC SCHEMAS ---
class LoanApplicant(BaseModel):
    Age: int = Field(..., example=28)
    Income: float = Field(..., example=5000.0)
    LoanAmount: float = Field(..., example=25000.0)
    CreditScore: int = Field(..., example=720)
    MonthsEmployed: int = Field(..., example=24)

# --- ROUTES ---

@app.get("/")
def home():
    return {"message": "CLICS FastAPI + MongoDB Backend is running!"}

@app.post("/predict")
async def predict_and_save_loan(applicant: LoanApplicant):
    try:
        # 1. Features Matrix taiyar karna
        features = np.array([[
            applicant.Age,
            applicant.Income,
            applicant.LoanAmount,
            applicant.CreditScore,
            applicant.MonthsEmployed
        ]])
        
        # 2. Scale Input Data
        features_scaled = scaler.transform(features)
        
        # 3. Probability aur Threshold High-Precision Calculation (70%)
        probability = model.predict_proba(features_scaled)[0][1]
        threshold = 0.70
        
        if probability >= threshold:
            prediction = 1
            status = "High Risk (Defaulter)"
        else:
            prediction = 0
            status = "Safe (Approved)"
            
        defaulter_prob_percentage = round(float(probability) * 100, 2)

        # 4. MongoDB Document structure taiyar karna
        prediction_document = {
            "applicant_data": applicant.dict(),
            "prediction": prediction,
            "risk_status": status,
            "defaulter_probability": defaulter_prob_percentage,
            "evaluated_at": datetime.utcnow() # Real-time timestamp
        }
        
        # 5. Database mein asynchronous insert karna (MERN flow)
        await loan_collection.insert_one(prediction_document)
        
        # 6. Response return karna React frontend ko
        return {
            "status": "success",
            "prediction": prediction,
            "risk_status": status,
            "defaulter_probability": defaulter_prob_percentage,
            "message": "Prediction saved to database successfully!"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database or Prediction Error: {str(e)}")

# History fetch karne ke liye extra route (MERN Dashboard ke liye)
@app.get("/history")
async def get_prediction_history():
    predictions = []
    # Latest 20 predictions nikalne ke liye
    async for doc in loan_collection.find().sort("evaluated_at", -1).limit(20):
        doc["_id"] = str(doc["_id"]) # ObjectID ko string mein convert karna serialization ke liye
        predictions.append(doc)
    return {"status": "success", "data": predictions}