# model/

Place your trained TensorFlow/Keras CNN model here:

## Required Files

### model.h5
- A trained Keras model saved with `model.save('model.h5')`
- Expected input shape: `(None, 224, 224, 3)` — RGB images resized to 224×224
- Expected output: softmax probabilities over N disease classes

### labels.json (optional)
- JSON array of class name strings, ordered by class index
- Example: `["Apple – Apple Scab", "Apple – Black Rot", ...]`
- If absent, the service falls back to 38 default PlantVillage class names

## Training a Model

You can train on the PlantVillage dataset (54,306 images, 38 classes):

```python
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import MobileNetV2

# Transfer learning from MobileNetV2
base = MobileNetV2(input_shape=(224,224,3), include_top=False, weights='imagenet')
base.trainable = False

model = models.Sequential([
    base,
    layers.GlobalAveragePooling2D(),
    layers.Dense(256, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(38, activation='softmax'),  # adjust to your num_classes
])

model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
# ... train on your dataset ...
model.save('model/model.h5')
```

## Download Pre-trained Weights

Pre-trained PlantVillage models are available on:
- Kaggle: search "PlantVillage disease detection keras"
- Papers With Code: Plant Disease Detection benchmarks
- GitHub: git.io/plantvillage-deepnet

## Testing Without a Model

The AI service gracefully handles a missing model.h5:
- Returns `{ disease: "Unknown (Model not loaded)", confidence: 0 }`
- The Node.js backend treats this as a safe fallback
- All other modules (weather, market, crop, fertilizer) continue working normally
