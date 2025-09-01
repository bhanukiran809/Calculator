// State
let current = "0";
let previous = null;
let operator = null;
let justEvaluated = false;

const display = document.getElementById("display");
const keys = document.getElementById("keys");

// Update display
function render() {
  display.textContent = current;
}

// Clear all
function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  render();
}

// Delete last char
function deleteOne() {
  if (justEvaluated) {
    // After equals, DEL behaves like AC
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  render();
}

// Input a digit or dot
function inputChar(ch) {
  if (justEvaluated && !isOperator(ch)) {
    // Start fresh after equals if entering numbers
    current = "0";
    justEvaluated = false;
  }
  if (ch === ".") {
    if (!current.includes(".")) current += ".";
    render();
    return;
  }
  if (current === "0") current = ch;
  else current += ch;
  render();
}

// Operator helpers
function isOperator(ch) {
  return ["+", "−", "×", "÷", "+", "-", "*", "/"].includes(ch);
}

function setOperator(op) {
  // Normalize symbols to JS operators
  const map = { "add": "+", "subtract": "-", "multiply": "*", "divide": "/", "+": "+", "−": "-", "×": "*", "÷": "/" };
  const norm = map[op] || op;

  if (operator && !justEvaluated) {
    // Chain calculation if operator pressed twice
    evaluate();
  } else {
    previous = current;
  }
  operator = norm;
  current = "0";
  justEvaluated = false;
  render();
}

// Percent (treat as current = current/100)
function percent() {
  const n = parseFloat(current);
  if (!isNaN(n)) {
    current = (n / 100).toString();
    justEvaluated = false;
    render();
  }
}

// Core calculation without eval
function compute(aStr, bStr, op) {
  const a = parseFloat(aStr);
  const b = parseFloat(bStr);
  if (isNaN(a) || isNaN(b)) return bStr;

  switch (op) {
    case "+": return (a + b).toString();
    case "-": return (a - b).toString();
    case "*": return (a * b).toString();
    case "/": return b === 0 ? "Error" : (a / b).toString();
    default: return bStr;
  }
}

// Equals
function evaluate() {
  if (previous === null || operator === null) return;
  current = compute(previous, current, operator);
  previous = null;
  operator = null;
  justEvaluated = true;
  render();
}

// Click handling
keys.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const val = btn.textContent.trim();

  if (!action && !isNaN(Number(val))) {
    inputChar(val);
    return;
  }

  if (!action && val === ".") {
    inputChar(".");
    return;
  }

  switch (action) {
    case "clear": clearAll(); break;
    case "delete": deleteOne(); break;
    case "percent": percent(); break;
    case "equals": evaluate(); break;
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
      setOperator(action);
      break;
    default:
      // Fallback for symbol buttons if used directly
      if (isOperator(val)) setOperator(val);
      break;
  }
});

// Keyboard support
window.addEventListener("keydown", (e) => {
  const k = e.key;

  if (/\d/.test(k)) { inputChar(k); return; }
  if (k === ".") { inputChar("."); return; }
  if (k === "Backspace") { deleteOne(); return; }
  if (k === "Escape") { clearAll(); return; }
  if (k === "Enter" || k === "=") { evaluate(); return; }

  if (["+", "-", "*", "/"].includes(k)) {
    setOperator(k);
    return;
  }
});

// Initial render
render();