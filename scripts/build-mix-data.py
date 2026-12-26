"""Builds src/features/games/mix-data.json for the "Word or meaning" game.

Needs a running Ollama with the bge-m3 model:
    PYTHONIOENCODING=utf-8 uv run --no-project --with ollama python scripts/build-mix-data.py

Each question gets two real rankings of the same sentences: by shared words (BM25) and by meaning (cosine
similarity of bge-m3 embeddings). The page mixes the two rankings by position.
"""

import json
import re
import sys
from math import log, sqrt
from pathlib import Path

import ollama

OUT = Path(__file__).resolve().parent.parent / "src/features/games/mix-data.json"

DOCS = [
    "Code 1042: the bank refused the card.",
    "Code 1024: the payment page was open too long.",
    "Code 1402: the address is outside our area.",
    "Code 1204: the parcel is lost.",
    "Code 2104: the gift card is empty.",
    "Refunds reach your bank account in 5 working days.",
    "RX-7 trail shoe: runs small, so take one size up.",
    "RX-9 trail shoe: true to size, with a wide toe area.",
    "Swap a pair for another size within 30 days.",
    "Wash shoes by hand in cold water, never in a machine.",
    "Parcels usually arrive 3 to 5 days after they leave us.",
    "Sale shoes can be swapped, but we do not pay money back for them.",
]

# (id, question, number of the sentence that answers it)
QUESTIONS = [
    ("code", "Payment failed with 1402", 3),
    ("card", "My card shows 1204", 4),
    ("clean", "How do I clean dirty sneakers?", 10),
    ("bank", "How many days until my bank shows the refund for a sale pair?", 6),
    ("hinglish", "Paisa wapas kab milega?", 6),
]

# Very common words say nothing about the topic. PostgreSQL full-text search also drops them.
STOP_WORDS = set(
    "a an and are at been by can do does for from get got has have how i in is it my not of on or our please put "
    "should so still that the this to us was what when where why will with you your too".split()
)


def words(text: str) -> list[str]:
    found = re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", text.lower())
    return [word for word in found if word not in STOP_WORDS]


def bm25(question: str, k1: float = 1.5, b: float = 0.75) -> list[float]:
    docs = [words(doc) for doc in DOCS]
    average = sum(map(len, docs)) / len(docs)
    scores = [0.0] * len(docs)
    for word in set(words(question)):
        having = sum(word in doc for doc in docs)
        if having == 0:
            continue
        rarity = log((len(docs) - having + 0.5) / (having + 0.5) + 1)
        for i, doc in enumerate(docs):
            count = doc.count(word)
            scores[i] += rarity * count * (k1 + 1) / (count + k1 * (1 - b + b * len(doc) / average))
    return scores


def cosine(a: list[float], b: list[float]) -> float:
    return sum(x * y for x, y in zip(a, b)) / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


def main() -> None:
    vectors = ollama.embed(model="bge-m3", input=[*DOCS, *[q for _, q, _ in QUESTIONS]]).embeddings
    questions = []
    for i, (key, text, answer) in enumerate(QUESTIONS):
        by_word = bm25(text)
        by_meaning = [cosine(vectors[len(DOCS) + i], vector) for vector in vectors[: len(DOCS)]]
        questions.append({
            "id": key,
            "text": text,
            "answer": answer,
            "words": [round(score, 3) for score in by_word],
            "meaning": [round(score, 3) for score in by_meaning],
        })
        place = lambda scores: sorted(range(len(DOCS)), key=lambda d: -scores[d]).index(answer - 1) + 1
        found = "no shared word" if by_word[answer - 1] == 0 else f"place {place(by_word)}"
        print(f"{text}\n  words: {found}, meaning: place {place(by_meaning)}")
    if "--dry" not in sys.argv:
        data = {"docs": [{"id": i + 1, "text": doc} for i, doc in enumerate(DOCS)], "questions": questions}
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
