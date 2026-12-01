import torch
import torch.nn as nn
from typing import Dict, Any, Tuple, Optional

class ConvBlock(nn.Module):
    """Convolutional Block: Conv2d -> BatchNorm2d -> ReLU -> MaxPool2d."""
    def __init__(self, in_channels: int, out_channels: int):
        super().__init__()
        self.conv = nn.Conv2d(in_channels, out_channels, kernel_size=3, padding=1, bias=False)
        self.bn = nn.BatchNorm2d(out_channels)
        self.relu = nn.ReLU(inplace=True)
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.conv(x)
        x = self.bn(x)
        x = self.relu(x)
        x = self.pool(x)
        return x

class CustomCNN(nn.Module):
    """
    Custom 4-Block Convolutional Neural Network for AI vs Real Image Classification.
    Trained strictly from scratch without any pretrained backbone or ImageNet weights.
    
    Architecture:
      Input: (B, 3, 224, 224)
      Conv Block 1: Conv(3->32)   + BN + ReLU + MaxPool(2x2) -> (B, 32, 112, 112)
      Conv Block 2: Conv(32->64)  + BN + ReLU + MaxPool(2x2) -> (B, 64, 56, 56)
      Conv Block 3: Conv(64->128) + BN + ReLU + MaxPool(2x2) -> (B, 128, 28, 28)
      Conv Block 4: Conv(128->256)+ BN + ReLU + MaxPool(2x2) -> (B, 256, 14, 14)
      Global Average Pooling: (B, 256, 1, 1) -> (B, 256)
      Dropout: p = 0.4
      Linear Classifier: 256 -> 1
      Output: Scalar raw logit (Sigmoid activation yields model score in [0.0, 1.0])
    """

    def __init__(self, dropout_rate: float = 0.4):
        super().__init__()
        self.block1 = ConvBlock(3, 32)
        self.block2 = ConvBlock(32, 64)
        self.block3 = ConvBlock(64, 128)
        self.block4 = ConvBlock(128, 256)
        
        self.gap = nn.AdaptiveAvgPool2d((1, 1))
        self.flatten = nn.Flatten(start_dim=1)
        self.dropout = nn.Dropout(p=dropout_rate)
        self.fc = nn.Linear(256, 1)

        # Initialize weights with Kaiming He normal
        self._initialize_weights()

    def _initialize_weights(self):
        for m in self.modules():
            if isinstance(m, nn.Conv2d):
                nn.init.kaiming_normal_(m.weight, mode="fan_out", nonlinearity="relu")
            elif isinstance(m, nn.BatchNorm2d):
                nn.init.constant_(m.weight, 1.0)
                nn.init.constant_(m.bias, 0.0)
            elif isinstance(m, nn.Linear):
                nn.init.normal_(m.weight, 0.0, 0.01)
                nn.init.constant_(m.bias, 0.0)

    def forward(self, x: torch.Tensor, return_activations: bool = False):
        """
        Forward pass. If return_activations is True, returns logit along with
        real layer-wise feature dimensions and mean activation magnitudes.
        """
        act_info = []

        out1 = self.block1(x)
        if return_activations:
            act_info.append({
                "layer": "ConvBlock 1",
                "channels": 32,
                "shape": list(out1.shape[1:]),
                "mean_activation": round(out1.abs().mean().item(), 4)
            })

        out2 = self.block2(out1)
        if return_activations:
            act_info.append({
                "layer": "ConvBlock 2",
                "channels": 64,
                "shape": list(out2.shape[1:]),
                "mean_activation": round(out2.abs().mean().item(), 4)
            })

        out3 = self.block3(out2)
        if return_activations:
            act_info.append({
                "layer": "ConvBlock 3",
                "channels": 128,
                "shape": list(out3.shape[1:]),
                "mean_activation": round(out3.abs().mean().item(), 4)
            })

        out4 = self.block4(out3)
        if return_activations:
            act_info.append({
                "layer": "ConvBlock 4",
                "channels": 256,
                "shape": list(out4.shape[1:]),
                "mean_activation": round(out4.abs().mean().item(), 4)
            })

        pooled = self.gap(out4)
        flat = self.flatten(pooled)
        dropped = self.dropout(flat)
        logit = self.fc(dropped)

        if return_activations:
            return logit, act_info
        return logit

    def count_parameters(self) -> int:
        return sum(p.numel() for p in self.parameters() if p.requires_grad)

    def get_architecture_summary(self) -> Dict[str, Any]:
        return {
            "name": "Custom CNN",
            "type": "Convolutional Neural Network (4 Blocks)",
            "trained_from_scratch": True,
            "pretrained": False,
            "parameters": self.count_parameters(),
            "input_resolution": "224x224x3 RGB",
            "stages": [
                {"name": "Input", "channels": 3, "resolution": "224x224"},
                {"name": "ConvBlock 1", "channels": 32, "resolution": "112x112", "ops": "Conv3x3 -> BN -> ReLU -> MaxPool"},
                {"name": "ConvBlock 2", "channels": 64, "resolution": "56x56", "ops": "Conv3x3 -> BN -> ReLU -> MaxPool"},
                {"name": "ConvBlock 3", "channels": 128, "resolution": "28x28", "ops": "Conv3x3 -> BN -> ReLU -> MaxPool"},
                {"name": "ConvBlock 4", "channels": 256, "resolution": "14x14", "ops": "Conv3x3 -> BN -> ReLU -> MaxPool"},
                {"name": "Global Pooling", "channels": 256, "resolution": "1x1", "ops": "AdaptiveAvgPool2d"},
                {"name": "Dropout", "rate": 0.4},
                {"name": "Classifier", "in_features": 256, "out_features": 1, "ops": "Linear -> Sigmoid"}
            ]
        }
