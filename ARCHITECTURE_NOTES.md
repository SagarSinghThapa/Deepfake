# DeepVision — ASCII Architecture Notes (Backup Reference)

## 1. DeepVision Overall System Architecture

```
+-----------------------------------------------------------------------+
|                        FRONTEND (React + Vite)                        |
|  HOME  |  DETECTOR  |  MODELS (CNN V2 / UnivFD / Compare)  |  EVAL    |
+-----------------------------------+-----------------------------------+
                                    | HTTP / REST (JSON + Multipart)
                                    v
+-----------------------------------------------------------------------+
|                       BACKEND (FastAPI + PyTorch)                     |
|  GET /health   GET /models   GET /training/history   GET /evaluate/*  |
|  POST /predict/compare   POST /predict/custom-cnn   POST /predict/univfd
+-------------------+-------------------------------+-------------------+
                    |                               |
                    v                               v
+-----------------------------------+   +-------------------------------+
|       MODEL A: CUSTOM CNN V2      |   | MODEL B: UNIVERSALFAKEDETECT  |
|    (From-Scratch Experimental)    |   |     (Pretrained Baseline)     |
|    2,796,161 params | ~16.5 ms    |   |    CLIP ViT-L/14 | ~87.7 ms   |
+-----------------------------------+   +-------------------------------+
```

---

## 2. Custom CNN V2 Architecture (`backend/custom_cnn/model_v2.py`)

```
Input Image (B, 3, 224, 224)
   |
   +--> HighPassStem: hp = x - avg_pool2d(x, k=3)
   |    Concatenate [x, hp] -------------------> (B, 6, 224, 224)
   |
   +--> Stem: Conv3x3(6->32) + BN + ReLU ------> (B, 32, 224, 224)
   |
   +--> ResStage 1: 2x BasicBlock(32->32, s=1)-> (B, 32, 224, 224)
   |
   +--> ResStage 2: 2x BasicBlock(32->64, s=2)-> (B, 64, 112, 112)
   |
   +--> ResStage 3: 2x BasicBlock(64->128, s=2)> (B, 128, 56, 56)
   |
   +--> ResStage 4: 2x BasicBlock(128->256,s=2)> (B, 256, 28, 28)
   |
   +--> AdaptiveAvgPool2d(1) + Flatten --------> (B, 256)
   |
   +--> Dropout(0.3) + Linear(256 -> 1) -------> Raw Logit -> Sigmoid -> Score

BasicBlock(x):
   x ----+-------------------------------+
         |                               | (1x1 Conv+BN if stride!=1 or ch changes)
         v                               v
   Conv3x3 -> BN -> ReLU -> Conv3x3 -> BN -> (+) -> ReLU
```

---

## 3. UniversalFakeDetect Architecture (`backend/detector.py`)

```
Input Image (RGB)
   |
   +--> UnivFDReferencePreprocess: CenterCrop(224) + CLIP Mean/Std Norm
   |    (upscale short side to 224 only if < 224 px)
   |
   +--> OpenAI CLIP ViT-L/14 Visual Encoder
   |      - 14x14 Patch Embedding (16x16 = 256 patches + [CLS] = 257 tokens)
   |      - Positional Embeddings
   |      - 24 Vision Transformer Blocks (Multi-Head Self-Attention + MLP)
   |
   +--> Raw Un-normalized 768-D Visual Representation
   |
   +--> UnivFD Linear Head (fc_weights.pth: Linear(768 -> 1))
   |
   +--> Raw Logit -> Sigmoid -> Model Score (>= 0.5: Likely AI-generated)
```
