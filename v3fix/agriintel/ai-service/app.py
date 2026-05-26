"""
AgriIntel AI Service
FastAPI + CNN for plant disease prediction
Supports: TensorFlow, tensorflow-cpu, Anaconda TF
POST /predict -> { disease, confidence, all_classes }
"""
import os, io, base64, json, numpy as np
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils.preprocess import preprocess_image

app = FastAPI(title="AgriIntel AI Service", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

MODEL      = None
CLASS_NAMES = []
MODEL_PATH  = Path("model/model.h5")
LABELS_PATH = Path("model/labels.json")

DEFAULT_CLASSES = [
    "Apple___Apple_scab","Apple___Black_rot","Apple___Cedar_apple_rust","Apple___healthy",
    "Blueberry___healthy","Cherry_(including_sour)___Powdery_mildew","Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot","Corn_(maize)___Common_rust_",
    "Corn_(maize)___Northern_Leaf_Blight","Corn_(maize)___healthy",
    "Grape___Black_rot","Grape___Esca_(Black_Measles)","Grape___Leaf_blight_(Isariopsis_Leaf_Spot)","Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)","Peach___Bacterial_spot","Peach___healthy",
    "Pepper,_bell___Bacterial_spot","Pepper,_bell___healthy",
    "Potato___Early_blight","Potato___Late_blight","Potato___healthy",
    "Raspberry___healthy","Soybean___healthy","Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch","Strawberry___healthy",
    "Tomato___Bacterial_spot","Tomato___Early_blight","Tomato___Late_blight",
    "Tomato___Leaf_Mold","Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite","Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus","Tomato___Tomato_mosaic_virus","Tomato___healthy",
]

def try_load_model():
    """Try multiple TensorFlow import methods"""
    if not MODEL_PATH.exists():
        print(f"⚠️  {MODEL_PATH} not found. Running in fallback mode.")
        return None

    # Method 1: Standard TensorFlow
    try:
        import tensorflow as tf
        model = tf.keras.models.load_model(str(MODEL_PATH))
        print(f"✅ Model loaded via TensorFlow. Input: {model.input_shape}")
        return model
    except Exception as e1:
        print(f"⚠️  TF load failed: {str(e1)[:80]}")

    # Method 2: Keras standalone
    try:
        import keras
        model = keras.models.load_model(str(MODEL_PATH))
        print(f"✅ Model loaded via Keras standalone. Input: {model.input_shape}")
        return model
    except Exception as e2:
        print(f"⚠️  Keras load failed: {str(e2)[:80]}")

    # Method 3: h5py raw weights (last resort)
    try:
        import tensorflow as tf
        model = tf.keras.models.load_model(str(MODEL_PATH), compile=False)
        print(f"✅ Model loaded (compile=False). Input: {model.input_shape}")
        return model
    except Exception as e3:
        print(f"❌ All load methods failed. Running in fallback mode.")
        return None

@app.on_event("startup")
async def load_model():
    global MODEL, CLASS_NAMES
    MODEL = try_load_model()
    if LABELS_PATH.exists():
        with open(LABELS_PATH) as f:
            CLASS_NAMES = json.load(f)
        print(f"✅ Labels loaded: {len(CLASS_NAMES)} classes")
    else:
        CLASS_NAMES = DEFAULT_CLASSES
        print(f"ℹ️  Using default {len(CLASS_NAMES)} PlantVillage labels")

class PredictRequest(BaseModel):
    image: str
    format: str = "jpeg"

class PredictResponse(BaseModel):
    disease: str
    confidence: float
    all_classes: dict

@app.post("/predict", response_model=PredictResponse)
async def predict(body: PredictRequest):
    try:
        img_bytes = base64.b64decode(body.image)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image data")

    try:
        img_array = preprocess_image(img_bytes)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Image preprocessing failed: {e}")

    if MODEL is None:
        return PredictResponse(
            disease="Unknown (Model not loaded)",
            confidence=0.0,
            all_classes={"Unknown (Model not loaded)": 0.0}
        )

    try:
        predictions = MODEL.predict(img_array, verbose=0)[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {e}")

    labels = CLASS_NAMES if len(CLASS_NAMES) == len(predictions) else [f"Class_{i}" for i in range(len(predictions))]
    top_idx    = int(np.argmax(predictions))
    confidence = float(predictions[top_idx])
    disease    = labels[top_idx]
    top5       = np.argsort(predictions)[::-1][:5]
    all_classes = {labels[i]: round(float(predictions[i]), 4) for i in top5}

    return PredictResponse(disease=disease, confidence=round(confidence, 4), all_classes=all_classes)

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": MODEL is not None, "num_classes": len(CLASS_NAMES)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
