"""Uji lanjutan nerf_bug.py: bandingkan 2 view dan 8 view pada banyak sudut baru.

nerf_bug.py hanya menguji satu sudut (190 derajat). Di sini kedua model diuji pada
9 sudut, lalu dibandingkan dengan tebakan paling malas: gambar putih polos.

Jalankan: python experiment_view_angles.py
"""
from __future__ import annotations

import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from nerf_bug import (BUGGY_ANGLES, CAM_HEIGHT, FAR, FIXED_ANGLES, FOV, H, N_SAMPLES,
                      NEAR, RADIUS, W, _train_on)
from nerf_toy import psnr, render_analytic, render_grid, ring_camera

NOVEL_ANGLES = [22.5, 67.5, 112.5, 157.5, 190.0, 202.5, 247.5, 292.5, 337.5]


def main():
    grids = [_train_on(BUGGY_ANGLES)[0], _train_on(FIXED_ANGLES)[0]]
    rows = []
    for angle in NOVEL_ANGLES:
        camera, c2w = ring_camera(angle, radius=RADIUS, height=CAM_HEIGHT)
        target = render_analytic(W, H, FOV, camera, c2w, NEAR, FAR, N_SAMPLES)
        scores = [psnr(render_grid(g, W, H, FOV, camera, c2w, NEAR, FAR, N_SAMPLES)[0], target)
                  for g in grids]
        rows.append(scores + [psnr(np.ones_like(target), target)])
    table = np.array(rows)

    print("| Sudut | 2 view | 8 view | Putih polos |")
    print("|---|---|---|---|")
    for angle, (two, eight, white) in zip(NOVEL_ANGLES, table):
        print(f"| {angle:g} | {two:.2f} dB | {eight:.2f} dB | {white:.2f} dB |")
    two, eight, white = table.mean(axis=0)
    print(f"| **Rata-rata** | **{two:.2f} dB** | **{eight:.2f} dB** | **{white:.2f} dB** |")
    print(f"8 view lebih baik di {int((table[:, 1] > table[:, 0]).sum())} dari {len(table)} sudut")

    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs", "figures", "view_angles.png")
    plt.figure(figsize=(8, 4.3))
    plt.plot(NOVEL_ANGLES, table[:, 0], "o-", color="#d1495b", label="2 view (0 dan 20 derajat)")
    plt.plot(NOVEL_ANGLES, table[:, 1], "o-", color="#2d6a4f", label="8 view melingkar")
    plt.plot(NOVEL_ANGLES, table[:, 2], "--", color="#888888", label="gambar putih polos")
    plt.xlabel("Sudut kamera yang belum pernah dilihat (derajat)")
    plt.ylabel("PSNR (dB, makin tinggi makin mirip)")
    plt.title("Model 2 view hanya bagus di dekat foto latihnya")
    plt.ylim(7, 18)
    plt.grid(alpha=0.3)
    plt.legend()
    plt.tight_layout()
    plt.savefig(path, dpi=130)
    print("Tersimpan: docs/figures/view_angles.png")


if __name__ == "__main__":
    main()
