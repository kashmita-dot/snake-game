# Snake

A classic Snake game built with plain HTML, CSS, and JavaScript on the `<canvas>` element, in a pink and green theme.
live link -  https://kashmita-dot.github.io/snake-game/

## Features
- Canvas rendering with a `requestAnimationFrame` game loop
- Keyboard (arrows / WASD), swipe, and on-screen d-pad controls
- Pause and resume with Space
- Speed increases as you eat
- Best score saved in `localStorage`
- Light and dark themes, responsive layout

## Run it
Open `index.html` in a browser. No build step.

## What I learned
- Fixed-timestep game logic inside an animation loop
- Input queueing so fast key presses can't reverse the snake into itself
- Drawing on canvas and reading CSS variables so the theme applies to it
