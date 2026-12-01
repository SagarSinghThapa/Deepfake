# DeepVision — Viva & Presentation Revision Notes

---

## 30-SECOND EXPLANATION
DeepVision is an AI-generated image detection and evaluation platform. When a user uploads an image, it runs two different models side-by-side: **Custom CNN V2**, a 2.8-million-parameter residual CNN with a high-pass stem that we designed and trained strictly from scratch, and **UniversalFakeDetect**, a published pretrained detector built on OpenAI's CLIP ViT-L/14. Our experiment shows that training a detector from scratch on 6,375 images reaches only 57.57% validation accuracy, whereas pretrained CLIP representations generalize far better.

---

## 1-MINUTE EXPLANATION
Synthetic images from GANs and diffusion models often contain subtle artifacts invisible to the human eye. In DeepVision, we asked: *How does a custom CNN trained from scratch compare against a pretrained foundation-model detector?*
We built **Custom CNN V2** from random initialization using a parameter-free High-Pass Stem (`x - blur(x)`) and 4 residual stages (2.8M parameters), trained on 6,375 leakage-free images and validated on 1,605 images. It achieved 57.57% best validation accuracy before stopping at epoch 20. We compare it live against **UniversalFakeDetect** (CLIP ViT-L/14 + linear probe) on a provenance-verified 20-image face benchmark (10 real faces + 10 StyleGAN-generated synthetic faces from `RajuFace/140k-Real-and-Fake-Faces`, `test` split), where UniversalFakeDetect achieved **60.0% (12/20)** with **100% precision (0 false positives)** and Custom CNN V2 achieved **55.0% (11/20)**. The web app lets users test any image with both models, step through dynamic layer-by-layer visualizations of both architectures, and inspect real confusion matrices and metrics.

---

## PROJECT OBJECTIVE
To build a full-stack, scientifically honest AI-generated image detection platform that:
1. Compares a **from-scratch Custom CNN V2** against a **pretrained UniversalFakeDetect** baseline.
2. Evaluates both models on a leakage-free 20-image held-out benchmark (10 real, 10 AI).
3. Visualizes how CNNs and Vision Transformers process an image differently.

---

## WHY THIS IS GENERATIVE AI
Generative AI models (GANs, Diffusion Models) synthesize images by approximating real data distributions. Detecting synthetic images requires understanding generative artifacts (upsampling grids, high-frequency residuals, and semantic/structural inconsistencies) and evaluating how different neural architectures generalize across generative families.

---

## SYSTEM ARCHITECTURE
- **Frontend**: React + Vite + Tailwind CSS + Recharts + custom SVG neural-network visualizers.
- **Backend**: FastAPI + Uvicorn + PyTorch (CUDA with CPU fallback) + Pillow + scikit-learn.
- **Inference Flow**: Single upload → RGB validation → Parallel preprocessing (`SafeCenterCrop224 + ImageNet norm` for Custom CNN V2; `CenterCrop(224) + CLIP norm` for UnivFD) → Dual inference → Model Scores + Agreement/Disagreement.

---

## CUSTOM CNN V2
- **High-Pass Stem**: Computes `hp = x - avg_pool2d(x, 3)` and concatenates it with RGB (6 channels) so the first conv layer directly sees high-frequency noise residuals.
- **Convolution**: 3×3 spatial filters that extract local edges, textures, and residual patterns.
- **BatchNorm**: Normalizes intermediate feature distributions for stable training.
- **ReLU**: Non-linear activation (`max(0, x)`) suppressing negative activations.
- **Residual Connections**: `F(x) + x` skip connections allow gradients to flow directly across stages without vanishing.
- **Feature Extraction**: 4 residual stages (2 BasicBlocks each) with widths `32 → 64 → 128 → 256` and stride-2 downsampling (`224² → 112² → 56² → 28²`), followed by Global Average Pooling (`256-D`).
- **Classifier**: `Dropout(0.3)` + `Linear(256 → 1)` producing a raw logit, converted via Sigmoid to a Model Score in `[0, 1]`.

---

## WHY TRAINED FROM SCRATCH
To test the core research question honestly: how much synthetic-artifact signal can a custom architecture learn purely from 6,375 labeled images with zero transfer learning or ImageNet/CLIP priors?

## WHY CNN GOT ONLY 57.57%
Learning generalizable real-vs-AI artifacts from random initialization on ~6,375 images across 20 diverse object categories is very difficult; the visual diversity of natural scenes dominates over subtle generative artifacts without large-scale pretraining.

---

## UNIVERSALFAKEDETECT
Published at CVPR 2023 (Ojha et al.). It freezes a pretrained **CLIP ViT-L/14** visual encoder and trains only a single linear layer (`768 → 1`) to separate real vs. synthetic images in CLIP's feature space.

## CLIP
Contrastive Language–Image Pretraining (OpenAI): trained on 400M image-text pairs, producing rich 768-D visual representations that transfer well across unseen tasks.

## VISION TRANSFORMER (ViT)
Instead of sliding local 3×3 convolutional kernels, ViT splits the image into patches, embeds them as tokens, and uses global self-attention across 24 Transformer blocks.

## IMAGE PATCHES
CLIP ViT-L/14 divides a `224×224` image into a `16×16` grid of `14×14` pixel patches (`256` patches + `1 [CLS]` token = `257` tokens).

## SELF-ATTENTION
Computes pairwise attention between all patch tokens so distant parts of the image can interact directly in every layer.

---

## CNN VS VIT
- **CNN**: Local inductive bias (3×3 kernels), hierarchical spatial downsampling, very fast (~16 ms), 2.8M params.
- **ViT (CLIP)**: Global self-attention over patches, massive pretraining, slower (~89 ms), strong cross-domain generalization.

## PRETRAINED VS FROM-SCRATCH
Pretrained foundation features (CLIP) generalize far better on limited downstream data than a network initialized randomly on 6,375 images.

---

## KEY ML TERMS
- **BCEWithLogitsLoss**: Binary Cross-Entropy combined with Sigmoid in one numerically stable loss function.
- **AdamW**: Adam optimizer with decoupled weight decay (`1e-4`), preventing weights from growing too large.
- **Learning Rate**: Step size for weight updates (`1e-3` initial with Cosine decay schedule).
- **Batch Size**: Number of images processed per gradient step (`32`).
- **Epoch**: One full pass through the 6,375 training images (stopped at epoch 20; best epoch 19).
- **Precision**: `TP / (TP + FP)` — of images predicted AI, how many were actually AI (58.1% val for CNN V2).
- **Recall**: `TP / (TP + FN)` — of actual AI images, how many were caught (54.2% val for CNN V2).
- **F1 Score**: Harmonic mean of Precision and Recall (`2·P·R / (P+R)`, 56.1% val for CNN V2).
- **Confusion Matrix**: 2×2 table of `TN` (Real→Real), `FP` (Real→AI), `FN` (AI→Real), `TP` (AI→AI).
  - CNN V2 Validation (1,605): `TN=489, FP=314, FN=367, TP=435`.
- **Model Score**: Sigmoid output in `[0, 1]`, treated as statistical model evidence, NOT calibrated probability or proof.
- **Threshold**: `0.5` (`< 0.5` → Likely real, `≥ 0.5` → Likely AI-generated).

---

## DATA LEAKAGE
In our early V1 experiment, some evaluation images had overlap/leakage concerns, so we invalidated V1 (`custom_cnn_v1_contaminated.pth`) and built `dataset_v2` (6,375 train / 1,605 val) with verified **0** SHA-256 and **0** perceptual dHash overlap against the 20-image benchmark (`results/dataset_v2_verification.json`).

## WHY 20 IMAGES & WHY NOT ENOUGH FOR GENERAL CLAIMS
10 real + 10 AI is the standardized university benchmark requirement for controlled inspection. However, 20 images is too small to establish real-world accuracy across all generators, resolutions, and compressions.

## FALSE NEGATIVES & LIMITATIONS
Unseen generators, heavy JPEG compression, screenshots, resizing, and filters can erase generative artifacts and cause false negatives (missing AI images) or false positives.

## ETHICAL CONSIDERATIONS
No face swapping, no deepfake generation, no impersonation. Predictions are presented as "Likely real" / "Likely AI-generated" evidence, never absolute proof.

---

## WHAT I BUILT MYSELF vs. PRETRAINED
- **Did you make UnivFD?** No. UniversalFakeDetect and CLIP ViT-L/14 are pretrained open-source models (Ojha et al., CVPR 2023 / OpenAI).
- **Did you make the CNN?** Yes. Custom CNN V2 (`model_v2.py`, `train_v2.py`) was designed and trained from random initialization in this project.
- **What I built**: Custom CNN V2 architecture & training pipeline, leakage-free `dataset_v2` verification, comparative evaluation pipeline, FastAPI dual-model backend, React frontend, interactive neural-network visualizations, and model comparison.

## WHY NOT TRAIN VIT FROM SCRATCH?
Vision Transformers lack CNN spatial inductive bias and require millions of images (e.g., ImageNet-21k or 400M CLIP pairs) to train effectively from scratch.

## WHY USE UNIVFD?
It serves as a strong, published pretrained baseline to compare against our from-scratch Custom CNN V2.

## WHAT WOULD YOU IMPROVE WITH MORE TIME?
Train on multi-generator datasets (Diffusion + GAN + JPEG augmentations), calibrate model scores with temperature scaling, and evaluate on larger held-out benchmarks (e.g., GenImage).

---

## FINAL BENCHMARK
- **Dataset**: `RajuFace/140k-Real-and-Fake-Faces` (Hugging Face)
- **Split**: `test` (official test split)
- **Composition**: 10 real faces (`label=0`, rows `0,2,4,6,8,10,12,14,16,18`) + 10 StyleGAN-generated synthetic faces (`label=1`, rows `1,3,5,7,9,11,13,15,17,19`)
- **Selection**: Fixed before inference (`results/final_benchmark_manifest.json`), 0 SHA-256 and 0 dHash overlap with `dataset_v2`
- **Custom CNN V2**: **55.0% (11/20)** (`P=0.5556`, `R=0.5000`, `F1=0.5263`, `CM=[[6,4],[5,5]]`, `16.49 ms` avg)
- **UniversalFakeDetect**: **60.0% (12/20)** (`P=1.0000`, `R=0.2000`, `F1=0.3333`, `CM=[[10,0],[8,2]]`, `87.66 ms` avg)

### Is this specifically a face-swap deepfake benchmark?
No. The fake class in this final benchmark consists of StyleGAN-generated synthetic faces. Deepfakes are part of the broader synthetic-media problem, but the benchmark should technically be described as real versus StyleGAN-generated synthetic faces.

---

## 25 LIKELY VIVA QUESTIONS & CONCISE ANSWERS

1. **What does DeepVision do?**
   It detects whether an image is Likely Real or Likely AI-generated and compares a from-scratch Custom CNN V2 against pretrained UniversalFakeDetect.
2. **Did you train UniversalFakeDetect?**
   No, it is a pretrained CVPR 2023 baseline using OpenAI's CLIP ViT-L/14.
3. **What did you build from scratch?**
   Custom CNN V2 (`CustomCNNV2`), its training/leakage-verification pipeline, the FastAPI dual-model backend, and the React comparative UI & visualizations.
4. **Why does Custom CNN V2 have a High-Pass Stem?**
   To extract `x - blur(x)` noise residuals so the first conv layer focuses on high-frequency artifacts rather than just image content.
5. **How many parameters does Custom CNN V2 have?**
   2,796,161 trainable parameters.
6. **How many images was Custom CNN V2 trained on?**
   6,375 training images and 1,605 validation images (`dataset_v2`).
7. **Why did Custom CNN V2 get 57.57% validation accuracy?**
   Learning generalizable synthetic artifacts from random initialization on ~6.4K images is hard without large-scale pretrained priors.
8. **Why did training stop at epoch 20?**
   It triggered the predefined `stopped_not_learning` early-stop rule because validation accuracy remained below 60% (best epoch 19: 57.57%).
9. **What happened to V1?**
   V1 had evaluation leakage concerns, so we invalidated it (`custom_cnn_v1_contaminated.pth`) and built a verified leakage-free `dataset_v2` for V2.
10. **How did you verify zero data leakage?**
    Exact SHA-256 and perceptual dHash checks confirmed 0 overlaps between train, validation, and the 20-image benchmark.
11. **Why do you call the output "Model Score" instead of "Probability"?**
    Because raw Sigmoid(logit) is not formally calibrated as a true posterior probability.
12. **What is the decision threshold?**
    0.5: `< 0.5` is Likely Real, `≥ 0.5` is Likely AI-generated.
13. **What is UniversalFakeDetect's preprocessing?**
    `CenterCrop(224)` + CLIP mean/std normalization, passing raw un-normalized 768-D CLIP features into `Linear(768, 1)`.
14. **Why not L2-normalize CLIP features in UnivFD?**
    The reference WisconsinAIVision/UniversalFakeDetect implementation passes un-normalized 768-D features directly to the linear head.
15. **What are the 20-image benchmark results?**
    On the verified 20-image StyleGAN face benchmark (`RajuFace/140k-Real-and-Fake-Faces`, `test` split): UnivFD achieved **60.0% (12/20)** with **100% precision (0 FP)** and **20% recall** (`87.66 ms`), while Custom CNN V2 achieved **55.0% (11/20)** (`55.6%` P, `50.0%` R, `16.49 ms`).
16. **Does 20-image benchmark accuracy prove real-world accuracy?**
    No. A 20-image set is a small experimental benchmark and cannot establish real-world accuracy.
17. **What happens when the two models disagree?**
    We display `! Models Disagree` and explain that different architectures respond differently; we never average their scores.
18. **What loss function and optimizer did Custom CNN V2 use?**
    `BCEWithLogitsLoss` and `AdamW` with a Cosine learning rate schedule (`lr=1e-3`) and `bf16` autocast.
19. **What is a residual connection?**
    A skip path adding a block's input directly to its output (`F(x) + x`) to ease gradient flow.
20. **What is Global Average Pooling (GAP)?**
    Averaging each `28×28` feature map into a single value (`256 × 28 × 28 → 256-D`), reducing overfitting before the linear layer.
21. **How does ViT differ from CNN?**
    ViT splits the image into `14×14` patches and uses global self-attention across 24 Transformer layers instead of local 3×3 convolutions.
22. **Are the attention arcs in the UnivFD visualization real attention weights?**
    No, they are explicitly labeled as a conceptual/schematic self-attention visualization; only the final score, logit, and latency are measured from backend inference.
23. **Does DeepVision run on CPU if no GPU is available?**
    Yes, it automatically falls back to CPU and reports `CPU MODE` in the navbar.
24. **How do you handle invalid files?**
    Backend validates MIME/content via Pillow and rejects invalid, corrupted, or oversized (>10 MB) files with HTTP 400.
25. **What are the ethical safeguards?**
    No deepfake generation or face swapping; all outputs are framed as probabilistic evidence ("Likely Real" / "Likely AI-generated").
