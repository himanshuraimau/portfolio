---
title: mygpt
order: 2
summary: A character tokenizer and training examples for a language model, built from a Shakespeare corpus.
stack: [Python, PyTorch, Jupyter]
poster: /work/mygpt.webp
alt: Staggered rows of character tokens illustrating a one-position shift
links:
  - label: GitHub
    href: https://github.com/himanshuraimau/mygpt
  - label: Notebook
    href: https://github.com/himanshuraimau/mygpt/blob/master/gpt-dev.ipynb
---

## From a play to a tensor

How does a line of dialogue become a prediction task? I started with the smallest unit I could inspect directly, a single character.

I sorted the distinct characters in the corpus, assigned each one an integer and built a reverse lookup for decoding. I stored the encoded sequence in a PyTorch tensor, reserving the final 10% for validation.

## A check on the encoding

The 1,115,393 characters use 65 distinct symbols. The string `hi there` maps to `[46, 47, 1, 58, 46, 43, 56, 43]`. Decoding those eight integers gives back the original string, including its space.

For the prediction task, I paired an eight-character window with the same window shifted forward by one. [See the first training example](/blog/tech/language-models/shifted-targets/).

## Reproduce the first window

Run this from a checkout of the repository with Python 3.

```sh
python3 - <<'PY'
from pathlib import Path
text = Path('input.txt').read_text(encoding='utf-8')
vocab = sorted(set(text))
print(len(text), len(vocab))
print([vocab.index(c) for c in text[:9]])
PY
```

The notebook stops at constructing examples. A character vocabulary also means that a context of eight tokens covers only eight characters.
