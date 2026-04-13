---
title: Testing the renderer
date: 2026-04-13
---

## Formatting

- **Bold text** works.
- *Italic text* works.
- Combined **bold _and italic_** works.
- Inline code: `const x = 42;`

## Headings

### Sub-heading (h3)

#### Smaller heading (h4)

## Lists

Unordered list:

- Item one
- Item two
  - Nested item A
  - Nested item B
- Item three

Ordered list:

1. First
2. Second
3. Third

## Code Blocks

JavaScript example (should highlight as JavaScript):

```js
// JavaScript example
function greet(name) {
  console.log(`Hello, ${name}!`);
}
greet('Cthulhu');
```

Python example (should highlight as Python):

```python
# Python example
def greet(name):
    print(f"Hello, {name}!")

greet("Cthulhu")
```

Bash example:

```bash
# Shell example
echo "Hello world"
```

Fenced block without language (renders as plain preformatted text):

```
<this is not markdown, just plain text>
```

## Table

| Feature | Expected Result |
|---|---|
| Headings | Rendered as H1/H2/H3 |
| Code blocks | Highlighted when language provided |
| Script tags | Removed by sanitizer |
