# 🎯 Guess The Number

A neon arcade twist on the classic guessing game. Crack the secret digit
(**1–9**) in **3 tries**. A fresh secret number is rolled every time you
restart.

![HTML](https://img.shields.io/badge/HTML5-game-e34f26) ![No build](https://img.shields.io/badge/build-none-45f08a) ![Python](https://img.shields.io/badge/backend%20logic-Python-3776ab)

## Play it

Just open `index.html` in any modern browser — no build, no dependencies.

```bash
# optional: serve locally
python -m http.server 8000
# then visit http://localhost:8000
```

### Controls

| Action        | Input                        |
| ------------- | ---------------------------- |
| Guess         | Click a key or press `1`–`9` |
| Play again    | Button or `Enter`            |
| Mute / unmute | `M`                          |

## Features

- 🎨 Animated aurora background, glassmorphism card, neon keypad
- 💡 High / low hints, guess history chips, life orbs
- 🎉 Confetti burst on a win, screen shake on a miss
- 🔊 Procedural sound effects (Web Audio API — no asset files)
- 🔥 Win streak + best-streak saved to `localStorage`
- ♿ Respects `prefers-reduced-motion`

## Project layout

| File               | Role                                                             |
| ------------------ | --------------------------------------------------------------- |
| `index.html`       | Markup / layout                                                 |
| `style.css`        | All visuals and animations                                      |
| `script.js`        | Game logic + effects (mirrors the Python rules)                 |
| `guessing_game.py` | Original console version / canonical rules (random 1–9, 3 tries) |

The Python file is the reference implementation of the rules; the browser
version implements the same logic and adds the visuals.

## Run the Python version

```bash
python guessing_game.py
```
