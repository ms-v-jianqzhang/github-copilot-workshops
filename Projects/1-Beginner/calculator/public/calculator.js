// Calculator logic — no eval() is used anywhere.
//
// The calculator builds an expression from tokens (numbers + operators) and
// evaluates it using the shunting-yard algorithm, which respects operator
// precedence (PEMDAS) for + - * /.

(function () {
  'use strict';

  const MAX_DIGITS = 8;

  const displayEl = document.getElementById('display');
  const expressionEl = document.getElementById('expression');

  // tokens holds the running expression, e.g. ['12', '+', '3.5', '*', '4'].
  let tokens = [];
  // current is the number currently being typed (as a string), or null.
  let current = '';
  // When an error or a final result is shown, the next digit starts fresh.
  let justEvaluated = false;
  let errored = false;

  // ----- Display helpers -----------------------------------------------------

  function render() {
    expressionEl.textContent = tokens.join(' ') + (current ? ' ' + current : '');
    let shown;
    if (errored) {
      shown = 'ERR';
    } else if (current !== '') {
      shown = current;
    } else if (tokens.length > 0) {
      // Show the last number/result in the token list, if any.
      const lastNumber = [...tokens].reverse().find((t) => !isOperator(t));
      shown = lastNumber !== undefined ? lastNumber : '0';
    } else {
      shown = '0';
    }
    displayEl.textContent = shown;
  }

  // ----- Token utilities -----------------------------------------------------

  function isOperator(token) {
    return token === '+' || token === '-' || token === '*' || token === '/';
  }

  function digitCount(numStr) {
    // Count only digits (ignore sign and decimal point) for the 8-digit limit.
    return (numStr.match(/\d/g) || []).length;
  }

  // ----- Input handlers ------------------------------------------------------

  function inputDigit(digit) {
    if (errored) allClear();
    if (justEvaluated) {
      // Start a brand-new calculation after pressing '='.
      tokens = [];
      current = '';
      justEvaluated = false;
    }
    if (digitCount(current) >= MAX_DIGITS) return; // Ignore extra digits.
    if (current === '0') {
      current = digit; // Replace a lone leading zero.
    } else {
      current += digit;
    }
    render();
  }

  function inputDecimal() {
    if (errored) allClear();
    if (justEvaluated) {
      tokens = [];
      current = '';
      justEvaluated = false;
    }
    if (current === '') {
      current = '0.';
    } else if (!current.includes('.')) {
      current += '.';
    }
    render();
  }

  function inputOperator(op) {
    if (errored) return;
    justEvaluated = false;

    if (current !== '') {
      tokens.push(current);
      current = '';
    }

    if (tokens.length === 0) return; // Nothing to operate on yet.

    if (isOperator(tokens[tokens.length - 1])) {
      tokens[tokens.length - 1] = op; // Replace a trailing operator.
    } else {
      tokens.push(op);
    }
    render();
  }

  function negate() {
    if (errored) return;
    if (current !== '' && current !== '0') {
      current = current.startsWith('-') ? current.slice(1) : '-' + current;
    } else if (current === '' && tokens.length > 0) {
      // Negate the last completed number in the token list.
      for (let i = tokens.length - 1; i >= 0; i--) {
        if (!isOperator(tokens[i])) {
          tokens[i] = tokens[i].startsWith('-')
            ? tokens[i].slice(1)
            : '-' + tokens[i];
          break;
        }
      }
    }
    render();
  }

  // 'C' — clear the last number or operation entered.
  function clearEntry() {
    if (errored) {
      allClear();
      return;
    }
    if (current !== '') {
      current = '';
    } else if (tokens.length > 0) {
      tokens.pop();
    }
    render();
  }

  // 'AC' — clear everything.
  function allClear() {
    tokens = [];
    current = '';
    justEvaluated = false;
    errored = false;
    render();
  }

  function equals() {
    if (errored) return;
    if (current !== '') {
      tokens.push(current);
      current = '';
    }
    // Drop a dangling trailing operator (e.g. "5 +").
    if (tokens.length > 0 && isOperator(tokens[tokens.length - 1])) {
      tokens.pop();
    }
    if (tokens.length === 0) {
      render();
      return;
    }

    const result = evaluate(tokens);
    if (result === null || !isFinite(result) || resultTooLong(result)) {
      errored = true;
      render();
      return;
    }

    tokens = [formatResult(result)];
    justEvaluated = true;
    render();
  }

  // ----- Expression evaluation (shunting-yard, no eval) ----------------------

  const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2 };

  function evaluate(inputTokens) {
    const output = []; // RPN queue
    const ops = []; // operator stack

    for (const token of inputTokens) {
      if (isOperator(token)) {
        while (
          ops.length > 0 &&
          PRECEDENCE[ops[ops.length - 1]] >= PRECEDENCE[token]
        ) {
          output.push(ops.pop());
        }
        ops.push(token);
      } else {
        const value = Number(token);
        if (Number.isNaN(value)) return null;
        output.push(value);
      }
    }
    while (ops.length > 0) output.push(ops.pop());

    // Evaluate the RPN queue.
    const stack = [];
    for (const item of output) {
      if (typeof item === 'number') {
        stack.push(item);
      } else {
        const b = stack.pop();
        const a = stack.pop();
        if (a === undefined || b === undefined) return null;
        if (item === '/' && b === 0) return null; // Division by zero.
        stack.push(applyOp(item, a, b));
      }
    }
    return stack.length === 1 ? stack[0] : null;
  }

  function applyOp(op, a, b) {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return a / b;
      default: return NaN;
    }
  }

  function formatResult(value) {
    // Round to 3 decimal places, trimming trailing zeros.
    const rounded = Math.round(value * 1000) / 1000;
    return String(rounded);
  }

  function resultTooLong(value) {
    return digitCount(formatResult(value)) > MAX_DIGITS;
  }

  // ----- Event wiring --------------------------------------------------------

  document.querySelector('.keypad').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.digit !== undefined) {
      inputDigit(button.dataset.digit);
    } else if (button.dataset.op !== undefined) {
      inputOperator(button.dataset.op);
    } else {
      switch (button.dataset.action) {
        case 'decimal': inputDecimal(); break;
        case 'negate': negate(); break;
        case 'clear': clearEntry(); break;
        case 'all-clear': allClear(); break;
        case 'equals': equals(); break;
      }
    }
  });

  // Keyboard support.
  document.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '0' && key <= '9') {
      inputDigit(key);
    } else if (key === '.') {
      inputDecimal();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      inputOperator(key);
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault();
      equals();
    } else if (key === 'Backspace') {
      clearEntry();
    } else if (key === 'Escape') {
      allClear();
    }
  });

  render();
})();
