# Hail Mary

A daily college sports map trivia game. Pin a school that fits each prompt; rarer answers gain more yards. Five Hail Marys = a touchdown.

- `index.html`: the built game (served by GitHub Pages)
- `src/game.html`: page template (styles, markup, game logic, school list)
- `src/prompts.js`: the daily question bank, five prompts per day starting Dec 4, 2026
- `src/build.js`: injects map data and prompts into the template

## Build

```
cd src
npm install
npm run build
```
