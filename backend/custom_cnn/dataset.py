import os
from typing import Tuple, List
from PIL import Image
import torch
from torch.utils.data import Dataset
import torchvision.transforms as transforms

from backend.custom_cnn.augment import RandomJPEG

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def build_train_transform(augment: str = "v2") -> transforms.Compose:
    if augment == "v2":
        return transforms.Compose([
            transforms.RandomResizedCrop(224, scale=(0.55, 1.0), ratio=(0.8, 1.25)),
            transforms.RandomHorizontalFlip(p=0.5),
            transforms.ColorJitter(brightness=0.12, contrast=0.12, saturation=0.12, hue=0.03),
            RandomJPEG(p=0.40, quality=(30, 95)),
            transforms.RandomApply([transforms.GaussianBlur(3, sigma=(0.1, 1.2))], p=0.15),
            transforms.ToTensor(),
            transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
            transforms.RandomErasing(p=0.10, scale=(0.02, 0.10), value="random"),
        ])
    # legacy v1 augmentation
    return transforms.Compose([
        transforms.Resize((224, 224), interpolation=transforms.InterpolationMode.BILINEAR),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=10),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


class SafeCenterCrop224:
    """CenterCrop(224) that upscales images smaller than 224px on the short side to avoid zero-padding."""
    def __init__(self, size: int = 224):
        self.size = size
        self.crop = transforms.CenterCrop(size)

    def __call__(self, image: Image.Image) -> Image.Image:
        w, h = image.size
        if min(w, h) < self.size:
            scale = self.size / float(min(w, h))
            image = image.resize(
                (max(self.size, int(round(w * scale))), max(self.size, int(round(h * scale)))),
                resample=Image.BICUBIC,
            )
        return self.crop(image)


def build_eval_transform() -> transforms.Compose:
    return transforms.Compose([
        SafeCenterCrop224(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=IMAGENET_MEAN, std=IMAGENET_STD),
    ])


class RealAIDataset(Dataset):
    """
    PyTorch Dataset for Real vs AI-Generated Image Classification.
    Labels: 0 = Real, 1 = AI-Generated.
    """
    def __init__(self, root_dir: str, is_train: bool = True, augment: str = "v2"):
        self.root_dir = root_dir
        self.samples: List[Tuple[str, int]] = []

        real_dir = os.path.join(root_dir, "real")
        ai_dir = os.path.join(root_dir, "ai")

        if os.path.exists(real_dir):
            for fname in sorted(os.listdir(real_dir)):
                if fname.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
                    self.samples.append((os.path.join(real_dir, fname), 0))

        if os.path.exists(ai_dir):
            for fname in sorted(os.listdir(ai_dir)):
                if fname.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
                    self.samples.append((os.path.join(ai_dir, fname), 1))

        self.transform = build_train_transform(augment) if is_train else build_eval_transform()

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        path, label = self.samples[idx]
        with Image.open(path) as img:
            img = img.convert("RGB")
            tensor = self.transform(img)
        return tensor, torch.tensor(label, dtype=torch.float32)


def get_inference_transform() -> transforms.Compose:
    """Preprocessing for Custom CNN inference (matches validation protocol)."""
    return build_eval_transform()
