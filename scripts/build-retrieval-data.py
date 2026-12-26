"""Builds src/features/labs/retrieval-data.json for the "Meaning map" lab.

Needs a running Ollama with the bge-m3 model:
    PYTHONIOENCODING=utf-8 uv run --no-project --with ollama --with numpy python scripts/build-retrieval-data.py

Scores are cosine similarity in the full 1024 dimensions. Positions are a 2D PCA, only for
drawing. Dots that would cover each other are moved apart a little.
"""

import json
from pathlib import Path

import numpy as np
import ollama

MODEL = "bge-m3"
MIN_GAP = 0.125  # smallest distance between two dots, as a share of the map
OUT = Path(__file__).resolve().parent.parent / "src/features/labs/retrieval-data.json"

DOCS = [
    "You can return any item within 30 days of delivery.",
    "Sale items can be returned within 7 days of delivery.",
    "Refunds reach your bank account in 5 working days.",
    "We email you a tracking link when your order leaves our warehouse.",
    "Normal delivery takes 3 to 5 days.",
    "If your order is more than 2 days late, write to our support team.",
    "You can pay by card, by UPI, or in cash on delivery.",
    "We never store your card number.",
    "To get a different size, choose Exchange on your order page.",
    "Our shoes run small, so pick one size bigger.",
    "You can reset your password from the login page.",
    "You can change your address until the order is packed.",
    "Gift cards are valid for one year.",
    "Support is open from 9 am to 6 pm, Monday to Saturday.",
]

# (id, language, question, English meaning if needed, number of the sentence that answers it or None).
# A person chose the answers.
QUESTIONS = [
    ("pay", "en", "Can I pay when the box arrives?", None, 7),
    ("refund", "hi", "मेरा पैसा वापस कब मिलेगा?", "When will I get my money back?", 3),
    ("size", "en", "How do I swap my shoes for a bigger pair?", None, 9),
    ("late", "en", "My parcel has not come. What should I do?", None, 6),
    ("job", "en", "Do you hire Python developers?", None, None),
]


def embed(text: str) -> np.ndarray:
    """One request at a time, so other programs can use Ollama too. Returns a vector of length 1."""
    vector = np.array(ollama.embed(model=MODEL, input=text).embeddings[0])
    return vector / np.linalg.norm(vector)


def pca_2d(vectors: np.ndarray) -> tuple[np.ndarray, float]:
    """Positions between 0 and 1, and the share of the total spread that two dimensions keep."""
    centred = vectors - vectors.mean(axis=0)
    _, spread, axes = np.linalg.svd(centred, full_matrices=False)
    flat = centred @ axes[:2].T
    low, high = flat.min(axis=0), flat.max(axis=0)
    kept = float((spread[:2] ** 2).sum() / (spread**2).sum())
    return (flat - low) / (high - low), kept


def move_apart(points: np.ndarray, doc_count: int) -> np.ndarray:
    """Moves dots that would cover each other, so every number on the map can be read."""
    points = points.copy()
    for _ in range(200):
        for i in range(len(points)):
            for j in range(doc_count):
                if i == j:
                    continue
                gap = points[i] - points[j]
                distance = float(np.hypot(*gap)) or 1e-6
                if distance >= MIN_GAP:
                    continue
                push = gap / distance * (MIN_GAP - distance)
                # Sentences move each other. A question moves alone, because the map shows one at a time.
                if i < doc_count:
                    points[i] += push / 2
                    points[j] -= push / 2
                else:
                    points[i] += push
        points = points.clip(0, 1)
    return points


def main() -> None:
    docs = np.array([embed(text) for text in DOCS])
    questions = np.array([embed(text) for _, _, text, _, _ in QUESTIONS])
    scores = questions @ docs.T
    points, kept = pca_2d(np.vstack([docs, questions]))
    points = move_apart(points, len(DOCS))

    data = {
        "model": MODEL,
        "dimensions": int(docs.shape[1]),
        "keptBy2d": round(kept, 3),
        "docs": [
            {"id": i + 1, "text": text, "x": round(float(points[i][0]), 3), "y": round(float(points[i][1]), 3)}
            for i, text in enumerate(DOCS)
        ],
        "questions": [
            {
                "id": key,
                "lang": lang,
                "text": text,
                "meaning": meaning,
                "answer": answer,
                "x": round(float(points[len(DOCS) + i][0]), 3),
                "y": round(float(points[len(DOCS) + i][1]), 3),
                "scores": [round(float(score), 3) for score in scores[i]],
            }
            for i, (key, lang, text, meaning, answer) in enumerate(QUESTIONS)
        ],
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8", newline="\n")

    print(f"{data['dimensions']} dimensions, the 2D map keeps {kept:.0%} of the spread")
    for question in data["questions"]:
        ranked = sorted(enumerate(question["scores"], start=1), key=lambda pair: -pair[1])[:6]
        print(f"\n{question['text']} (answer: {question['answer']})")
        for number, score in ranked:
            print(f"  {score:.3f}  {number:>2}. {DOCS[number - 1]}")


if __name__ == "__main__":
    main()
