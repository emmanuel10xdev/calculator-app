const display = document.querySelector("#display");
const keypad = document.querySelector(".keypad");

let firstOperand = null;
let currentOperator = null;
let waitingForSecondOperand = false;
let justEvaluated = false;
let hasError = false;
let displayValue = "0";

function updateDisplay() {
    display.textContent = displayValue;

    if (displayValue.length > 14) {
        display.style.fontSize = "1.4rem";
    } else if (displayValue.length > 10) {
        display.style.fontSize = "1.8rem";
    } else {
        display.style.fontSize = "2.5rem";
    }
}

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
    if (b === 0) return null;
    return a / b;
}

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

function formatResult(number) {
    if (Object.is(number, -0)) return "0";
    return String(Number(number.toPrecision(12)));
}

function operatorSymbol(operator) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };

    return symbols[operator];
}

function clearCalculator() {
    firstOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = false;
    hasError = false;
    displayValue = "0";

    updateDisplay();
}

function showError(message) {
    displayValue = message;
    firstOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;
    hasError = true;

    updateDisplay();
}

function getCurrentNumber() {
    const parts = displayValue.split(" ");
    return parts[parts.length - 1];
}

function inputNumber(number) {
    if (hasError) {
        clearCalculator();
    }

    if (justEvaluated) {
        displayValue = number;
        firstOperand = null;
        currentOperator = null;
        justEvaluated = false;

        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        displayValue = `${formatResult(firstOperand)} ${operatorSymbol(currentOperator)} ${number}`;
        waitingForSecondOperand = false;

        updateDisplay();
        return;
    }

    const currentNumber = getCurrentNumber();

    if (currentNumber.replace("-", "").replace(".", "").length >= 12) {
        return;
    }

    const newNumber = currentNumber === "0"
        ? number
        : currentNumber + number;

    const parts = displayValue.split(" ");
    parts[parts.length - 1] = newNumber;

    displayValue = parts.join(" ");

    updateDisplay();
}

function inputDecimal() {
    if (hasError) {
        clearCalculator();
    }

    if (justEvaluated) {
        displayValue = "0.";
        firstOperand = null;
        currentOperator = null;
        justEvaluated = false;

        updateDisplay();
        return;
    }

    if (waitingForSecondOperand) {
        displayValue = `${formatResult(firstOperand)} ${operatorSymbol(currentOperator)} 0.`;
        waitingForSecondOperand = false;

        updateDisplay();
        return;
    }

    const currentNumber = getCurrentNumber();

    if (!currentNumber.includes(".")) {
        const parts = displayValue.split(" ");
        parts[parts.length - 1] += ".";

        displayValue = parts.join(" ");
    }

    updateDisplay();
}

function calculate() {
    if (
        currentOperator === null ||
        firstOperand === null ||
        waitingForSecondOperand
    ) {
        return;
    }

    const secondOperand = Number(getCurrentNumber());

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
    currentOperator = null;
    waitingForSecondOperand = false;
    justEvaluated = true;

    updateDisplay();
}

function inputOperator(nextOperator) {
    if (hasError) return;

    const inputValue = Number(getCurrentNumber());

    if (currentOperator !== null && !waitingForSecondOperand) {
        const secondOperand = inputValue;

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

        firstOperand = result;
    } else if (firstOperand === null || justEvaluated) {
        firstOperand = inputValue;
    }

    currentOperator = nextOperator;
    waitingForSecondOperand = true;
    justEvaluated = false;

    displayValue = `${formatResult(firstOperand)} ${operatorSymbol(nextOperator)}`;

    updateDisplay();
}

function backspace() {
    if (hasError || justEvaluated) {
        clearCalculator();
        return;
    }

    if (waitingForSecondOperand) {
        return;
    }

    const parts = displayValue.split(" ");
    let currentNumber = parts[parts.length - 1];

    if (
        currentNumber.length <= 1 ||
        (currentNumber.length === 2 && currentNumber.startsWith("-"))
    ) {
        currentNumber = "0";
    } else {
        currentNumber = currentNumber.slice(0, -1);
    }

    parts[parts.length - 1] = currentNumber;
    displayValue = parts.join(" ");

    updateDisplay();
}

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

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

updateDisplay();
