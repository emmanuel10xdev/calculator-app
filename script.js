const display = document.querySelector("#display");
const keypad = document.querySelector(".keypad");

// Calculator variables
let firstOperand = null;
let secondOperand = null;
let currentOperator = null;
let waitingForSecondOperand = false;
let justEvaluated = false;
let hasError = false;

let displayValue = "0";

// Update calculator display
function updateDisplay() {
    display.textContent = displayValue;

    if (displayValue.length > 10) {
        display.style.fontSize = "1.7rem";
    } else {
        display.style.fontSize = "2.5rem";
    }
}

// Basic math functions
function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    if (b === 0) {
        return null;
    }

    return a / b;
}

// Perform the selected operation
function operate(operator, a, b) {
    switch (operator) {
        case "+":
            return add(a, b);

        case "-":
            return subtract(a, b);

        case "*":
            return multiply(a, b);

        case "/":
            return divide(a, b);

        default:
            return null;
    }
}

// Format calculation results
function formatResult(number) {
    if (Object.is(number, -0)) {
        return "0";
    }

    return String(Number(number.toPrecision(12)));
}

// Reset calculator
function clearCalculator() {
    firstOperand = null;
    secondOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = false;
    hasError = false;
    displayValue = "0";

    updateDisplay();
}

// Handle errors
function showError(message) {
    displayValue = message;

    firstOperand = null;
    secondOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;
    hasError = true;

    updateDisplay();
}

// Input numbers
function inputNumber(number) {
    if (hasError) {
        clearCalculator();
    }

    if (justEvaluated) {
        displayValue = number;
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        displayValue = number;
        waitingForSecondOperand = false;
    } else {
        if (displayValue.replace("-", "").replace(".", "").length >= 12) {
            return;
        }

        displayValue =
            displayValue === "0" ? number : displayValue + number;
    }

    updateDisplay();
}

// Input decimal point
function inputDecimal() {
    if (hasError) {
        clearCalculator();
    }

    if (justEvaluated) {
        displayValue = "0.";
        justEvaluated = false;
        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        displayValue = "0.";
        waitingForSecondOperand = false;
    } else if (!displayValue.includes(".")) {
        displayValue += ".";
    }

    updateDisplay();
}

// Calculate the current operation
function calculate() {
    if (
        currentOperator === null ||
        firstOperand === null ||
        waitingForSecondOperand
    ) {
        return;
    }

    secondOperand = Number(displayValue);

    const result = operate(
        currentOperator,
        firstOperand,
        secondOperand
    );

    if (result === null) {
        showError("Nice try!");
        return;
    }

    if (!Number.isFinite(result)) {
        showError("Too big!");
        return;
    }

    displayValue = formatResult(result);

    firstOperand = null;
    secondOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;

    updateDisplay();
}

// Handle operators
function inputOperator(nextOperator) {
    if (hasError) {
        return;
    }

    const inputValue = Number(displayValue);

    if (currentOperator !== null && !waitingForSecondOperand) {
        secondOperand = inputValue;

        const result = operate(
            currentOperator,
            firstOperand,
            secondOperand
        );

        if (result === null) {
            showError("Nice try!");
            return;
        }

        if (!Number.isFinite(result)) {
            showError("Too big!");
            return;
        }

        displayValue = formatResult(result);
        firstOperand = result;

        updateDisplay();
    } else {
        firstOperand = inputValue;
    }

    currentOperator = nextOperator;
    waitingForSecondOperand = true;
    justEvaluated = false;
}

// Backspace
function backspace() {
    if (hasError || justEvaluated) {
        clearCalculator();
        return;
    }

    if (waitingForSecondOperand) {
        return;
    }

    if (displayValue.length === 1 ||
        (displayValue.length === 2 && displayValue.startsWith("-"))) {
        displayValue = "0";
    } else {
        displayValue = displayValue.slice(0, -1);
    }

    updateDisplay();
}

// Handle button clicks
keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    if (button.dataset.number !== undefined) {
        inputNumber(button.dataset.number);
    }

    if (button.dataset.operator) {
        inputOperator(button.dataset.operator);
    }

    if (button.dataset.action === "decimal") {
        inputDecimal();
    }

    if (button.dataset.action === "equals") {
        calculate();
    }

    if (button.dataset.action === "clear") {
        clearCalculator();
    }

    if (button.dataset.action === "backspace") {
        backspace();
    }
});

// Keyboard support
document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        inputNumber(key);
    }

    if (["+", "-", "*", "/"].includes(key)) {
        inputOperator(key);
    }

    if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    if (key === ".") {
        inputDecimal();
    }

    if (key === "Backspace") {
        backspace();
    }

    if (key === "Escape" || key === "Delete") {
        clearCalculator();
    }
});

// Initial display
updateDisplay();
