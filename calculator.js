// Calculator state
let currentOperand = "0";
let previousOperand = "";
let operation = null;
let resetScreen = false;
let calculationHistory = [];
let isHistoryVisible = false;

// DOM Elements
const currentOperandElement = document.querySelector(".current-operand");
const previousOperandElement = document.querySelector(".previous-operand");
const numberButtons = document.querySelectorAll(".number");
const operatorButtons = document.querySelectorAll(".operator");
const equalsButton = document.querySelector(".equals");
const clearButton = document.querySelector(".clear");
const deleteButton = document.querySelector(".delete");
const clearHistoryButton = document.querySelector(".clear-history");
const closeHistoryButton = document.querySelector(".close-history");
const historyToggle = document.querySelector(".history-toggle");
const historyPanel = document.querySelector(".history-panel");
const historyList = document.querySelector(".history-list");

// Event Listeners
for (let i = 0; i < numberButtons.length; i++) {
  numberButtons[i].addEventListener("click", function() {
    appendNumber(this.getAttribute("data-number"));
  });
}

for (let i = 0; i < operatorButtons.length; i++) {
  operatorButtons[i].addEventListener("click", function() {
    setOperation(this.getAttribute("data-operation"));
  });
}

equalsButton.addEventListener("click", evaluate);
clearButton.addEventListener("click", clear);
deleteButton.addEventListener("click", deleteNumber);
clearHistoryButton.addEventListener("click", clearHistory);
closeHistoryButton.addEventListener("click", toggleHistory);
historyToggle.addEventListener("click", toggleHistory);

// Keyboard support
document.addEventListener("keydown", handleKeyboardInput);

// Functions
function appendNumber(number) {
  if (currentOperand === "0" || resetScreen) {
    currentOperand = "";
    resetScreen = false;
  }

  // Prevent multiple decimal points
  if (number === ".") {
    let hasDecimal = false;
    for (let i = 0; i < currentOperand.length; i++) {
      if (currentOperand[i] === ".") {
        hasDecimal = true;
        break;
      }
    }
    if (hasDecimal) return;
  }

  currentOperand = currentOperand + number;
  updateDisplay();
}

function setOperation(op) {
  if (currentOperand === "") return;

  if (previousOperand !== "") {
    evaluate();
  }

  operation = op;
  previousOperand = currentOperand;
  currentOperand = "";
  updateDisplay();
}

function evaluate() {
  if (previousOperand === "" || currentOperand === "" || operation === null)
    return;

  let computation;
  const prev = parseFloat(previousOperand);
  const current = parseFloat(currentOperand);

  if (isNaN(prev) || isNaN(current)) return;

  if (operation === "+") {
    computation = prev + current;
  } else if (operation === "-") {
    computation = prev - current;
  } else if (operation === "*") {
    computation = prev * current;
  } else if (operation === "÷") {
    if (current === 0) {
      alert("Cannot divide by zero!");
      clear();
      return;
    }
    computation = prev / current;
  } else {
    return;
  }

  // Add to history
  addToHistory(prev, current, operation, computation);
  
  currentOperand = computation.toString();
  operation = null;
  previousOperand = "";
  resetScreen = true;
  updateDisplay();
}

function clear() {
  currentOperand = "0";
  previousOperand = "";
  operation = null;
  updateDisplay();
}

function deleteNumber() {
  if (currentOperand.length === 1) {
    currentOperand = "0";
  } else {
    let newOperand = "";
    for (let i = 0; i < currentOperand.length - 1; i++) {
      newOperand = newOperand + currentOperand[i];
    }
    currentOperand = newOperand;
  }
  updateDisplay();
}

function updateDisplay() {
  currentOperandElement.textContent = currentOperand;

  if (operation !== null) {
    previousOperandElement.textContent = previousOperand + " " + operation;
  } else {
    previousOperandElement.textContent = previousOperand;
  }
}

function handleKeyboardInput(e) {
  if ((e.key >= "0" && e.key <= "9")) appendNumber(e.key);
  if (e.key === ".") appendNumber(".");
  if (e.key === "=" || e.key === "Enter") evaluate();
  if (e.key === "Backspace") deleteNumber();
  if (e.key === "Escape") {
    if (isHistoryVisible) {
      toggleHistory();
    } else {
      clear();
    }
  }
  if (e.key === "+" || e.key === "-" || e.key === "*" || e.key === "/") {
    const op = e.key === "/" ? "÷" : e.key;
    setOperation(op);
  }
  if (e.key === "h" || e.key === "H") {
    toggleHistory();
  }
}

// History Functions
function addToHistory(prev, current, operation, result) {
  const historyItem = {
    expression: `${prev} ${operation} ${current}`,
    result: result,
    timestamp: new Date()
  };
  
  calculationHistory.unshift(historyItem); // Add to beginning of array
  
  // Keep only last 20 calculations
  if (calculationHistory.length > 20) {
    calculationHistory.pop();
  }
  
  updateHistoryDisplay();
}

function updateHistoryDisplay() {
  if (calculationHistory.length === 0) {
    historyList.innerHTML = '<div class="history-empty">No calculations yet</div>';
    return;
  }
  
  historyList.innerHTML = '';
  
  for (let i = 0; i < calculationHistory.length; i++) {
    const item = calculationHistory[i];
    const historyItemElement = document.createElement('div');
    historyItemElement.className = 'history-item';
    
    historyItemElement.innerHTML = `
      <div class="history-expression">${item.expression}</div>
      <div class="history-result">= ${item.result}</div>
    `;
    
    // Add click event to reuse history result
    historyItemElement.addEventListener('click', function() {
      currentOperand = item.result.toString();
      resetScreen = true;
      updateDisplay();
      // Auto-close history on mobile after selection
      if (window.innerWidth <= 800) {
        toggleHistory();
      }
    });
    
    historyList.appendChild(historyItemElement);
  }
}

function clearHistory() {
  calculationHistory = [];
  updateHistoryDisplay();
}

function toggleHistory() {
  isHistoryVisible = !isHistoryVisible;
  
  if (isHistoryVisible) {
    historyPanel.classList.remove('hidden');
    // Add overlay for mobile
    if (window.innerWidth <= 800) {
      const overlay = document.createElement('div');
      overlay.className = 'overlay';
      overlay.addEventListener('click', toggleHistory);
      document.body.appendChild(overlay);
    }
  } else {
    historyPanel.classList.add('hidden');
    // Remove overlay for mobile
    if (window.innerWidth <= 800) {
      const overlay = document.querySelector('.overlay');
      if (overlay) {
        overlay.remove();
      }
    }
  }
  
  // Update toggle button icon
  const icon = historyToggle.querySelector('i');
  if (isHistoryVisible) {
    icon.className = 'fas fa-times';
    historyToggle.title = 'Hide History';
  } else {
    icon.className = 'fas fa-history';
    historyToggle.title = 'Show History';
  }
}

// Initialize history display
updateHistoryDisplay();