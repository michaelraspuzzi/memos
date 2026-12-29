"""Reproduce the numbers in ../mnist-154-bytes.html.

pip install numpy scikit-learn
Put the four official MNIST .gz files in a folder, then:
    python reproduce.py path/to/mnist

Also writes A.bin, B.bin, ya.bin and yb.bin, the inputs for search.c.
"""
import gzip
import os
import sys

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

KEY = b"+0GZe1hI-YUmra./_J&UyWxx=xq3f+2_e|#p&fw&0 &SsG-R.b%]Ho@9P"
PROGRAMS = {
    "Cranmer, 154 bytes": 'from numpy import*\nd=gradient\np=argmin([*b"' + KEY.decode()
    + '"]**c_[11:21]@fft.irfftn(X*d(d(X))).T[:,:3].flat[:57])',
    "aiusecaneverything, 147 bytes": "from numpy import*\nd=gradient\n"
    'p=argmin([*b" u (:&hIWY!Wra./QZK1I-ffSx{3*}skoQS+&zwO0z&SsG}].b%Sv~"]'
    "**c_[11:21]@fft.irfftn(X*d(d(X))).T[:3,:3].flat)",
    # Published as 143 bytes with "from pylab import*"; same arithmetic in NumPy.
    "Shikhman, 143 bytes as published": "from numpy import*\nfrom numpy.fft import*\nd=gradient\n"
    'p=argmin([*b"+0GZ&}hI-YUmra./_JK;yWff=xqEf+2_e|#p&fwAbb&Ss8-R.b%RHo"]'
    "**c_[11:21]@irfftn(X*d(d(X))).T[:3,:3].flat)",
}


def load(folder):
    def read(name, offset):
        with gzip.open(os.path.join(folder, name)) as f:
            return np.frombuffer(f.read(), np.uint8, offset=offset)

    out = []
    for part in ("train", "t10k"):
        out.append(read(f"{part}-images-idx3-ubyte.gz", 16).reshape(-1, 28, 28).astype(float))
        out.append(read(f"{part}-labels-idx1-ubyte.gz", 8).astype(int))
    return out


def features(X, gate=True):
    out = []
    for i in range(0, len(X), 2000):
        x = X[i : i + 2000]
        first = np.stack(np.gradient(x, axis=(1, 2)), 1)
        maps = np.stack(np.gradient(first, axis=(1, 2, 3)), 1)
        if gate:
            maps = x[:, None, None] * maps
        f = np.fft.irfftn(maps, axes=(1, 2, 3, 4)).transpose(0, 4, 3, 2, 1)
        out.append(f[:, :, :3].reshape(len(x), -1)[:, :57])
    return np.concatenate(out)


def weights(key):
    with np.errstate(all="ignore"):
        return np.array(list(key), dtype=np.int64) ** np.arange(11, 21)[:, None]


def main():
    Xtr, ytr, Xte, yte = load(sys.argv[1])
    for name, src in PROGRAMS.items():
        code, right = compile(src, name, "exec"), 0
        for x, y in zip(Xte, yte):
            env = {"X": x}
            exec(code, env)
            right += int(env["p"]) == y
        print(f"{name}: {right / 100:.2f}% test")

    A, B, w = features(Xtr), features(Xte), weights(KEY)
    acc = lambda w, F, y: 100 * ((w @ F.T).argmin(0) == y).mean()
    print(f"training images {acc(w, A, ytr):.2f}%  rank {np.linalg.matrix_rank(B)}")
    big = sum(c**e > 2**63 - 1 for c in KEY for e in range(11, 21))
    print(f"powers too big for int64: {big} of 570")
    print(f"float powers {acc(np.array([[float(c)**e for c in KEY] for e in range(11, 21)]), B, yte):.2f}%")
    print(f"ink x 0.1 {acc(w, features(Xte * 0.1), yte):.2f}%  inverted {acc(w, features(255 - Xte), yte):.2f}%")
    for dy in (1, 3):
        s = np.zeros_like(Xte)
        s[:, dy:] = Xte[:, :-dy]
        print(f"down {dy} px {acc(w, features(s), yte):.2f}%")
    rng = np.random.default_rng(0)
    chars = np.array([c for c in range(32, 127) if c not in (34, 92)])
    rand = [acc(weights(rng.choice(chars, 57)), B, yte) for _ in range(500)]
    print(f"500 random keys: mean {np.mean(rand):.2f}%, best {max(rand):.2f}%")

    def refit(a, b):
        s = StandardScaler().fit(a)
        return 100 * LogisticRegression(max_iter=1000).fit(s.transform(a), ytr).score(s.transform(b), yte)

    print(f"trained weights, same 57 measurements {refit(A, B):.2f}%")
    print(f"without multiplying by X {refit(features(Xtr, False), features(Xte, False)):.2f}%")
    print(f"784 raw pixels {refit(Xtr.reshape(-1, 784) / 255, Xte.reshape(-1, 784) / 255):.2f}%")

    k = 1 / np.abs(A).max()
    (A * k).astype("f4").tofile("A.bin")
    (B * k).astype("f4").tofile("B.bin")
    ytr.astype("i4").tofile("ya.bin")
    yte.astype("i4").tofile("yb.bin")


if __name__ == "__main__":
    main()
