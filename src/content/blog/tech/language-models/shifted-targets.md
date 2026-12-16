---
title: Why eight inputs need nine characters
date: 2026-12-16
description: Tracing the first training window in mygpt, one character at a time.
---

The first line of my Shakespeare dataset starts with `First Citizen:`. I took the first eight characters and tried to write down the answer the model should predict at each step.

```text
position    0  1  2  3  4  5  6  7
input       F  i  r  s  t  ·  C  i
target      i  r  s  t  ·  C  i  t
```

The dot stands for a space. After `F`, the target is `i`. After `First`, the target is the space. After `First Ci`, the target is `t`, which sits just outside the input.

That last prediction is why I need **nine** characters to make eight input and target pairs.

## Checking the actual IDs

In [mygpt](/work/mygpt/), I assign an ID to each character by sorting the 65 symbols in the text. Here's what the two slices look like.

```python
x = data[:8]   # 18 47 56 57 58  1 15 47
y = data[1:9]  # 47 56 57 58  1 15 47 58
```

An easy check is to compare `x[1:]` with `y[:-1]`. If they differ, something went wrong when cutting the windows. I also check the last target separately, since the overlap leaves that one out.
