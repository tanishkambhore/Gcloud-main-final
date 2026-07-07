from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services import predict_leaf_disease, forecast_market_prices, analyze_soil_health
import uvicorn

app = FastAPI(
    title="AgriAI AI Services Engine",
    description="Python FastAPI backend serving machine learning inference pipelines",
    version="1.0.0"
)

# Enable CORS for all local requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic schemas for input validation
class HistoricalPricePoint(BaseModel):
    date: str
    price: float

class MarketPredictionRequest(BaseModel):
    crop: str
    base_price: float
    historical_data: List[HistoricalPricePoint]

class SoilHealthRequest(BaseModel):
    n: float
    p: float
    k: float
    ph: float
    organic_carbon: float
    crop: str

class IrrigationRequest(BaseModel):
    crop: str
    farm_size: float
    soil_type: str
    soil_moisture: float
    temp: float
    rain_probability: float

class WeatherAdvisoryRequest(BaseModel):
    temp: float
    humidity: float
    rain_probability: float
    wind_speed: float
    crop: str

@app.post("/api/predict-disease")
async def predict_disease(file: UploadFile = File(...)):
    """
    Accepts an uploaded image file, processes the bytes, and returns a crop leaf disease analysis.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a valid image")
    try:
        image_bytes = await file.read()
        prediction = predict_leaf_disease(image_bytes)
        return prediction
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing failed: {str(e)}")

@app.post("/api/predict-market-prices")
async def predict_prices(req: MarketPredictionRequest):
    """
    Predicts future crop pricing using historical pricing time-series and fits a regression model.
    """
    history = [{"date": pt.date, "price": pt.price} for pt in req.historical_data]
    prediction = forecast_market_prices(req.crop, req.base_price, history)
    return prediction

@app.post("/api/recommend-soil")
async def recommend_soil(req: SoilHealthRequest):
    """
    Evaluates soil NPK, pH, and Organic Carbon and recommends crops and fertilizers.
    """
    recommendation = analyze_soil_health(req.n, req.p, req.k, req.ph, req.organic_carbon, req.crop)
    return recommendation

@app.post("/api/recommend-irrigation")
async def recommend_irrigation(req: IrrigationRequest):
    """
    Calculates exact watering demands, pump runtimes, and calendar schedules.
    """
    # Base calculation formula
    base_liters = 10000 if req.crop.lower().split(" ")[0] in ["sugarcane", "rice"] else 6000
    soil_mult = 1.2 if req.soil_type == "Sandy" else 0.85 if req.soil_type == "Clay" else 1.0
    moisture_mult = max(0.1, (100 - req.soil_moisture) / 100)
    
    # Weather multiplier
    temp_mult = 1 + (req.temp - 30) * 0.02 if req.temp > 30 else 1.0
    rain_mult = max(0.0, 1 - (req.rain_probability / 100))
    
    liters = int(base_liters * req.farm_size * soil_mult * moisture_mult * temp_mult * rain_mult)
    
    # Assumes a 250 LPM (Liters per minute) water pump
    pump_minutes = int(liters / 250)
    savings = int(35 + (req.soil_moisture / 4)) # water saving estimation
    
    hours_to_next = 24 if req.soil_moisture < 50 else 48
    if req.rain_probability > 60:
        hours_to_next += 24
        
    calendar = [
        {"day": "Monday", "action": "Irrigate" if req.soil_moisture < 50 else "Skip", "duration": f"{pump_minutes} mins", "time": "06:30 AM"},
        {"day": "Wednesday", "action": "Skip (Rain)" if req.rain_probability > 50 else "Irrigate", "duration": f"{int(pump_minutes * 0.85)} mins", "time": "06:30 AM"},
        {"day": "Friday", "action": "Irrigate", "duration": f"{pump_minutes} mins", "time": "06:30 AM"},
    ]
    
    moisture_curve = []
    curr = req.soil_moisture
    for i, d in enumerate(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]):
        if i in [0, 2, 4]:
            curr = min(90.0, curr + 25.0)
        else:
            curr = max(30.0, curr - 10.0)
        moisture_curve.append({"day": d, "moisture": int(curr), "optimalMin": 45, "optimalMax": 80})
        
    return {
        "waterRequirement": liters,
        "nextIrrigationTime": f"{hours_to_next} hours",
        "waterSavingPercentage": min(70, savings),
        "pumpRunningTime": f"{pump_minutes} mins",
        "expectedWaterConsumption": liters,
        "moistureCurve": moisture_curve,
        "waterUsageHistory": [
            {"name": "Week 1", "consumption": int(liters * 6.2)},
            {"name": "Week 2", "consumption": int(liters * 5.7)},
            {"name": "Week 3", "consumption": int(liters * 6.0)},
            {"name": "Week 4", "consumption": int(liters * 5.1)},
        ],
        "calendar": calendar
    }

@app.post("/api/recommend-weather")
async def recommend_weather(req: WeatherAdvisoryRequest):
    """
    Computes sowing and spraying thresholds from weather parameters.
    """
    sowing = "Suitable" if req.temp < 36 and req.rain_probability < 70 else "Delay Sowing (extreme condition)"
    harvesting = "Suitable" if req.rain_probability < 40 else "Delay Harvesting (rain expected)"
    spraying = "Safe" if req.wind_speed < 15 and req.rain_probability < 30 else "Do Not Spray (high wind/rain drift)"
    risk = "High" if req.humidity > 80 and req.temp > 22 else "Low"
    
    return {
        "bestSowingDay": f"{sowing}. Ground soil indicators are stable.",
        "bestHarvestingDay": f"{harvesting}. Sunny window suggested.",
        "diseaseRisk": f"{risk} fungal risk based on relative humidity of {req.humidity}%.",
        "sprayingAdvisory": f"{spraying}. Wind speed is {req.wind_speed} km/h.",
        "irrigationAdvisory": "Delay irrigation. Rain is incoming." if req.rain_probability > 60 else "Irrigate normally."
    }

@app.get("/")
def read_root():
    return {"status": "running", "engine": "AgriAI AI Microservice API", "ports": [8000]}

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
