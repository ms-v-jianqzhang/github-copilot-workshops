# Node.js Calculator

A browser-based calculator served by a small, **zero-dependency** Node.js
server. It supports basic arithmetic, follows the order of operations (PEMDAS),
and handles common edge cases like division by zero and invalid input.

The `eval()` function is **not** used anywhere — expressions are parsed and
evaluated with the shunting-yard algorithm.

## Features

- Display showing the current entry or the result of the last operation.
- Entry pad with digits `0-9`, operators `+`, `-`, `×`, `÷`, plus `=`, `C`
  (clear last entry), and `AC` (clear all).
- Numbers limited to **8 digits**; extra digits are ignored.
- **Order of operations (PEMDAS)** — e.g. `2 + 3 × 4 = 14`.
- Edge-case handling:
  - Division by zero shows `ERR`.
  - Results exceeding 8 digits show `ERR`.
- Bonus features:
  - `+/-` to change the sign of the current number.
  - Decimal point for floating-point numbers (up to 3 decimal places).
- Keyboard support (digits, `+ - * /`, `Enter`/`=`, `Backspace`, `Esc`).

## Requirements

- [Node.js](https://nodejs.org/) v14 or newer (no external packages needed).

## How to run

1. Open a terminal in this folder:

   ```bash
   cd Projects/1-Beginner/calculator
   ```

2. Start the server:

   ```bash
   npm start
   ```

   or directly:

   ```bash
   node server.js
   ```

3. Open your browser to:

   ```
   http://localhost:3000
   ```

To use a different port, set the `PORT` environment variable, e.g.
`PORT=8080 node server.js`.

## Controls

| Button | Action                                            |
| ------ | ------------------------------------------------- |
| `0-9`  | Enter a digit (max 8 digits per number)           |
| `.`    | Enter a decimal point                             |
| `+ - × ÷` | Arithmetic operators                           |
| `=`    | Evaluate the expression                           |
| `C`    | Clear the last number or operation                |
| `AC`   | Clear everything and reset the display to `0`     |
| `+/-`  | Toggle the sign of the current number             |

## Project structure

```
calculator/
├── package.json        # Project metadata + start script
├── server.js           # Zero-dependency static file server
├── README.md           # This file
└── public/
    ├── index.html      # Calculator markup
    ├── style.css       # Styling
    └── calculator.js   # Calculator logic (no eval)
```
