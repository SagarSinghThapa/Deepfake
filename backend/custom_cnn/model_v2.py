"""
Candidate V2 architecture for the Custom CNN (trained strictly from scratch).

Motivation
----------
The V1 4-block CNN sat at ~50% train accuracy on the full 1,600-image ProGAN
subset. Its global average pooling over a 14x14 map washes out the local
high-frequency periodic artifacts that distinguish GAN images. V2 adds:

  * a fixed, parameter-free high-pass stem:  hp = x - blur(x)
    concatenated with the RGB input, so the first conv sees the noise residual
    directly (inspired by SRM / noiseprint forensics);
  * a small residual network (BasicBlock) for stable from-scratch optimisation;
  * GroupNorm option for small batches.

No pretrained weights and no external features are used anywhere.
"""
import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Dict, Any, List


class HighPassStem(nn.Module):
    """Concatenate RGB with a fixed 3x3 box-blur residual (no learnable params)."""

    def __init__(self, kernel_size: int = 3):
        super().__init__()
        self.k = kernel_size
        self.pad = kernel_size // 2

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        blur = F.avg_pool2d(x, self.k, stride=1, padding=self.pad)
        hp = x - blur
        return torch.cat([x, hp], dim=1)  # 6 channels


class BasicBlock(nn.Module):
    def __init__(self, in_ch: int, out_ch: int, stride: int = 1,
                 norm: str = "bn"):
        super().__init__()
        Norm = nn.BatchNorm2d if norm == "bn" else nn.GroupNorm
        self.conv1 = nn.Conv2d(in_ch, out_ch, 3, stride, 1, bias=False)
        self.bn1 = Norm(out_ch) if norm == "bn" else Norm(8, out_ch)
        self.conv2 = nn.Conv2d(out_ch, out_ch, 3, 1, 1, bias=False)
        self.bn2 = Norm(out_ch) if norm == "bn" else Norm(8, out_ch)
        self.short = None
        if stride != 1 or in_ch != out_ch:
            self.short = nn.Sequential(
                nn.Conv2d(in_ch, out_ch, 1, stride, bias=False),
                Norm(out_ch) if norm == "bn" else Norm(8, out_ch),
            )

    def forward(self, x):
        idt = x if self.short is None else self.short(x)
        out = F.relu(self.bn1(self.conv1(x)), inplace=True)
        out = self.bn2(self.conv2(out))
        return F.relu(out + idt, inplace=True)


class CustomCNNV2(nn.Module):
    """
    Input (B,3,224,224)
      -> HighPassStem (6 ch)
      -> Conv 3x3 32 + BN + ReLU
      -> 4 residual stages (32,64,128,256), 2 blocks each, stride 2 between stages
      -> GlobalAvgPool -> Dropout -> Linear(256,1)
    Output: raw logit.
    """

    def __init__(self, dropout_rate: float = 0.3, widths=(32, 64, 128, 256),
                 blocks_per_stage: int = 2, norm: str = "bn",
                 use_highpass: bool = True):
        super().__init__()
        self.use_highpass = use_highpass
        in_ch = 6 if use_highpass else 3
        self.hp = HighPassStem(3) if use_highpass else nn.Identity()
        self.stem = nn.Sequential(
            nn.Conv2d(in_ch, widths[0], 3, 1, 1, bias=False),
            nn.BatchNorm2d(widths[0]),
            nn.ReLU(inplace=True),
        )
        stages = []
        c = widths[0]
        for i, w in enumerate(widths):
            stride = 1 if i == 0 else 2
            for b in range(blocks_per_stage):
                stages.append(BasicBlock(c, w, stride if b == 0 else 1, norm=norm))
                c = w
        self.stages = nn.Sequential(*stages)
        self.gap = nn.AdaptiveAvgPool2d(1)
        self.dropout = nn.Dropout(dropout_rate)
        self.fc = nn.Linear(widths[-1], 1)
        self._init()

    def _init(self):
        for m in self.modules():
            if isinstance(m, nn.Conv2d):
                nn.init.kaiming_normal_(m.weight, mode="fan_out", nonlinearity="relu")
            elif isinstance(m, nn.BatchNorm2d):
                nn.init.constant_(m.weight, 1.0)
                nn.init.constant_(m.bias, 0.0)
            elif isinstance(m, nn.Linear):
                nn.init.normal_(m.weight, 0.0, 0.01)
                nn.init.constant_(m.bias, 0.0)

    def forward(self, x, return_activations: bool = False):
        acts: List[Dict[str, Any]] = []
        x = self.hp(x)
        x = self.stem(x)
        if return_activations:
            acts.append({"layer": "Stem", "channels": x.shape[1],
                         "shape": list(x.shape[2:]),
                         "mean_activation": round(x.abs().mean().item(), 4)})
        idx = 0
        for block in self.stages:
            x = block(x)
            idx += 1
            if return_activations and idx % 2 == 0:
                acts.append({"layer": f"ResStage {idx // 2}", "channels": x.shape[1],
                             "shape": list(x.shape[2:]),
                             "mean_activation": round(x.abs().mean().item(), 4)})
        x = self.gap(x).flatten(1)
        logit = self.fc(self.dropout(x))
        if return_activations:
            return logit, acts
        return logit

    def count_parameters(self) -> int:
        return sum(p.numel() for p in self.parameters() if p.requires_grad)

    def get_architecture_summary(self) -> Dict[str, Any]:
        return {
            "name": "Custom CNN V2",
            "type": "Residual CNN (high-pass stem)",
            "trained_from_scratch": True,
            "pretrained": False,
            "parameters": self.count_parameters(),
            "input_resolution": "224x224x3 RGB",
        }
