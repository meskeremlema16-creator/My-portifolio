const display = document.getElementById("display");
const expressionDisplay = document.getElementById("expression");
const statusMessage = document.getElementById("calculator-status");
const angleModeButton = document.getElementById("angle-mode");
const memoryIndicator = document.getElementById("memory-indicator");
const historyToggle = document.getElementById("history-toggle");
const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");

const HISTORY_KEY = "meskerem-calculator-history";
const MEMORY_KEY = "meskerem-calculator-memory";
const ANGLE_KEY = "meskerem-calculator-angle";
const MAX_HISTORY = 20;

let expression = "";
let currentEntry = "0";
let justEvaluated = false;
let angleMode = localStorage.getItem(ANGLE_KEY) === "RAD" ? "RAD" : "DEG";
let memoryValue = Number(localStorage.getItem(MEMORY_KEY)) || 0;
let history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
let secondMode = false;
let lastExpressionLabel = "";

function formatNumber(value) {
    if (!Number.isFinite(value)) {
        throw new Error("The result is outside the calculator's supported range.");
    }
    return String(Number(value.toPrecision(12)));
}

function prettify(value) {
    return value
        .replace(/\bpi\b/g, "π")
        .replace(/\*/g, "×")
        .replace(/\//g, "÷")
        .replace(/\b(sqrt|asin|acos|atan)\b/g, function (name) {
            return { sqrt: "√", asin: "sin⁻¹", acos: "cos⁻¹", atan: "tan⁻¹" }[name];
        });
}

function renderDisplay() {
    display.textContent = currentEntry;
    expressionDisplay.textContent = lastExpressionLabel || prettify(expression);
    memoryIndicator.textContent = memoryValue === 0 ? "Memory empty" : "Memory stored";
    memoryIndicator.classList.toggle("has-memory", memoryValue !== 0);
    angleModeButton.textContent = angleMode;
    angleModeButton.setAttribute("aria-label", "Angle mode: " + (angleMode === "DEG" ? "degrees" : "radians"));
}

function setError(message) {
    currentEntry = "Error";
    expression = "";
    justEvaluated = false;
    lastExpressionLabel = "";
    statusMessage.textContent = message;
    renderDisplay();
}

function clearCalculator() {
    expression = "";
    currentEntry = "0";
    justEvaluated = false;
    lastExpressionLabel = "";
    statusMessage.textContent = "";
    renderDisplay();
}

function tokenize(source) {
    const tokens = [];
    let position = 0;

    while (position < source.length) {
        const remaining = source.slice(position);
        const whitespace = remaining.match(/^\s+/);
        if (whitespace) {
            position += whitespace[0].length;
            continue;
        }

        const number = remaining.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i);
        if (number) {
            tokens.push({ type: "number", value: Number(number[0]) });
            position += number[0].length;
            continue;
        }

        const identifier = remaining.match(/^[a-z]+/i);
        if (identifier) {
            tokens.push({ type: "identifier", value: identifier[0].toLowerCase() });
            position += identifier[0].length;
            continue;
        }

        const character = source[position];
        if ("+-*/^()%!".includes(character)) {
            tokens.push({ type: "operator", value: character });
            position++;
            continue;
        }

        throw new Error("That character is not supported.");
    }

    return tokens;
}

function evaluateExpression(source) {
    const tokens = tokenize(source);
    let position = 0;

    function peek(value) {
        return tokens[position] && tokens[position].value === value;
    }

    function consume(value) {
        if (!peek(value)) {
            throw new Error("Check the operators and parentheses in your expression.");
        }
        position++;
    }

    function parsePrimary() {
        const token = tokens[position];
        if (!token) {
            throw new Error("Enter a number or complete the expression.");
        }

        if (token.type === "number") {
            position++;
            return token.value;
        }

        if (token.type === "identifier") {
            position++;
            if (token.value === "pi") {
                return Math.PI;
            }
            if (token.value === "e") {
                return Math.E;
            }

            const supportedFunctions = ["sin", "cos", "tan", "asin", "acos", "atan", "sqrt", "ln", "log"];
            if (!supportedFunctions.includes(token.value)) {
                throw new Error("That scientific function is not supported.");
            }
            consume("(");
            const argument = parseAdditive();
            consume(")");
            return applyFunction(token.value, argument);
        }

        if (peek("(")) {
            position++;
            const value = parseAdditive();
            consume(")");
            return value;
        }

        throw new Error("Enter a number or check the expression.");
    }

    function parsePostfix() {
        let value = parsePrimary();
        while (peek("!") || peek("%")) {
            const operator = tokens[position++].value;
            if (operator === "%") {
                value /= 100;
            } else {
                if (!Number.isInteger(value) || value < 0 || value > 170) {
                    throw new Error("Factorial requires a whole number from 0 to 170.");
                }
                let result = 1;
                for (let factor = 2; factor <= value; factor++) {
                    result *= factor;
                }
                value = result;
            }
        }
        return value;
    }

    function parsePower() {
        const base = parsePostfix();
        if (peek("^")) {
            position++;
            return Math.pow(base, parseUnary());
        }
        return base;
    }

    function parseUnary() {
        if (peek("+")) {
            position++;
            return parseUnary();
        }
        if (peek("-")) {
            position++;
            return -parseUnary();
        }
        return parsePower();
    }

    function parseMultiplicative() {
        let value = parseUnary();
        while (peek("*") || peek("/")) {
            const operator = tokens[position++].value;
            const right = parseUnary();
            value = operator === "*" ? value * right : value / right;
        }
        return value;
    }

    function parseAdditive() {
        let value = parseMultiplicative();
        while (peek("+") || peek("-")) {
            const operator = tokens[position++].value;
            const right = parseMultiplicative();
            value = operator === "+" ? value + right : value - right;
        }
        return value;
    }

    if (tokens.length === 0) {
        throw new Error("Enter a calculation first.");
    }

    const result = parseAdditive();
    if (position !== tokens.length) {
        throw new Error("Check the operators and parentheses in your expression.");
    }
    if (!Number.isFinite(result)) {
        throw new Error("This calculation has no finite result.");
    }
    return result;
}

function applyFunction(name, value) {
    const angle = angleMode === "DEG" ? Math.PI / 180 : 1;
    switch (name) {
        case "sin":
            return Math.sin(value * angle);
        case "cos":
            return Math.cos(value * angle);
        case "tan":
            return Math.tan(value * angle);
        case "asin": {
            if (value < -1 || value > 1) {
                throw new Error("Inverse sine accepts values from −1 to 1.");
            }
            const result = Math.asin(value);
            return angleMode === "DEG" ? result * 180 / Math.PI : result;
        }
        case "acos": {
            if (value < -1 || value > 1) {
                throw new Error("Inverse cosine accepts values from −1 to 1.");
            }
            const result = Math.acos(value);
            return angleMode === "DEG" ? result * 180 / Math.PI : result;
        }
        case "atan": {
            const result = Math.atan(value);
            return angleMode === "DEG" ? result * 180 / Math.PI : result;
        }
        case "sqrt":
            if (value < 0) {
                throw new Error("Square root requires a non-negative number.");
            }
            return Math.sqrt(value);
        case "ln":
            if (value <= 0) {
                throw new Error("Natural logarithm requires a number greater than zero.");
            }
            return Math.log(value);
        case "log":
            if (value <= 0) {
                throw new Error("Logarithm requires a number greater than zero.");
            }
            return Math.log10(value);
        default:
            throw new Error("That function is not available.");
    }
}

function updateExpressionLabel() {
    lastExpressionLabel = "";
    expressionDisplay.textContent = prettify(expression);
}

function isValueAtEnd() {
    return /(?:\d|\)|!|%)$/.test(expression) || /\b(?:pi|e)$/.test(expression);
}

function appendOperator(operator) {
    statusMessage.textContent = "";
    if (currentEntry === "Error") {
        statusMessage.textContent = "Correct the expression or clear the calculator first.";
        return;
    }
    if (justEvaluated) {
        expression = currentEntry;
        justEvaluated = false;
    }

    if (!expression && operator !== "-") {
        statusMessage.textContent = "Enter a number before choosing an operator.";
        return;
    }

    if (/[+\-*/^]$/.test(expression)) {
        expression = expression.slice(0, -1) + operator;
    } else {
        expression += operator;
    }
    currentEntry = "0";
    updateExpressionLabel();
    renderDisplay();
}

function enterDigit(digit) {
    statusMessage.textContent = "";
    if (currentEntry === "Error") {
        expression = "";
        currentEntry = "0";
        justEvaluated = false;
        lastExpressionLabel = "";
    }
    if (justEvaluated) {
        expression = "";
        currentEntry = "0";
        justEvaluated = false;
        lastExpressionLabel = "";
    }

    if (/(?:\b(?:pi|e)|[)!%])$/.test(expression)) {
        expression += "*";
        currentEntry = "0";
    }

    if (currentEntry === "Error" || currentEntry === "0" || /[+\-*/^(]$/.test(expression)) {
        currentEntry = digit;
        expression += digit;
    } else if (currentEntry.replace("-", "").length < 16) {
        currentEntry += digit;
        expression += digit;
    }
    updateExpressionLabel();
    renderDisplay();
}

function enterDecimal() {
    statusMessage.textContent = "";
    if (justEvaluated) {
        expression = "";
        currentEntry = "0";
        justEvaluated = false;
        lastExpressionLabel = "";
    }

    if (/[+\-*/^(]$/.test(expression) || !expression) {
        currentEntry = "0.";
        expression += "0.";
    } else if (!currentEntry.includes(".")) {
        currentEntry += ".";
        expression += ".";
    }
    updateExpressionLabel();
    renderDisplay();
}

function appendConstant(name) {
    statusMessage.textContent = "";
    if (justEvaluated) {
        expression = "";
        justEvaluated = false;
        lastExpressionLabel = "";
    } else if (isValueAtEnd()) {
        expression += "*";
    }

    expression += name;
    currentEntry = formatNumber(name === "pi" ? Math.PI : Math.E);
    updateExpressionLabel();
    renderDisplay();
}

function appendParenthesis(isOpen) {
    statusMessage.textContent = "";
    if (justEvaluated && isOpen) {
        expression = "";
        currentEntry = "0";
        justEvaluated = false;
        lastExpressionLabel = "";
    }

    if (isOpen) {
        if (isValueAtEnd()) {
            expression += "*";
        }
        expression += "(";
        currentEntry = "0";
    } else if (expression && isValueAtEnd()) {
        expression += ")";
    } else {
        statusMessage.textContent = "Add a value before closing the parentheses.";
    }
    updateExpressionLabel();
    renderDisplay();
}

function applyScientificFunction(name) {
    statusMessage.textContent = "";
    if (justEvaluated) {
        expression = currentEntry;
    }
    const operand = expression || currentEntry;
    try {
        evaluateExpression(operand);
    } catch (error) {
        statusMessage.textContent = error.message;
        return;
    }
    expression = operand;
    justEvaluated = false;
    lastExpressionLabel = "";

    if (name === "square") {
        expression = "(" + expression + ")^2";
    } else if (name === "reciprocal") {
        expression = "1/(" + expression + ")";
    } else if (name === "factorial") {
        expression = "(" + expression + ")!";
    } else {
        expression = name + "(" + expression + ")";
    }

    try {
        currentEntry = formatNumber(evaluateExpression(expression));
        statusMessage.textContent = "";
    } catch (error) {
        currentEntry = "Error";
        statusMessage.textContent = error.message;
    }
    updateExpressionLabel();
    renderDisplay();
}

function addHistoryItem(expressionText, resultText) {
    history.unshift({
        expression: expressionText,
        result: resultText,
        timestamp: Date.now()
    });
    history = history.slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    historyList.replaceChildren();
    historyEmpty.hidden = history.length > 0;

    history.forEach(function (item, index) {
        const row = document.createElement("li");
        row.className = "history-item";
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.historyIndex = String(index);

        const expressionText = document.createElement("span");
        expressionText.className = "history-expression";
        expressionText.textContent = prettify(item.expression);
        const resultText = document.createElement("span");
        resultText.className = "history-result";
        resultText.textContent = item.result;

        button.append(expressionText, resultText);
        row.append(button);
        historyList.append(row);
    });
}

function showResult() {
    statusMessage.textContent = "";
    if (!expression) {
        statusMessage.textContent = "Enter a calculation first.";
        return;
    }

    try {
        const formula = prettify(expression);
        const result = formatNumber(evaluateExpression(expression));
        currentEntry = result;
        lastExpressionLabel = formula + " =";
        addHistoryItem(expression, result);
        expression = result;
        justEvaluated = true;
        renderDisplay();
    } catch (error) {
        setError(error.message);
    }
}

function runAction(action) {
    switch (action) {
        case "clear":
            clearCalculator();
            break;
        case "decimal":
            enterDecimal();
            break;
        case "equals":
            showResult();
            break;
        case "sign":
            if (expression || justEvaluated) {
                const operand = justEvaluated ? currentEntry : expression;
                try {
                    evaluateExpression(operand);
                } catch (error) {
                    statusMessage.textContent = error.message;
                    return;
                }
                expression = "-(" + operand + ")";
                justEvaluated = false;
                currentEntry = formatNumber(evaluateExpression(expression));
                updateExpressionLabel();
                renderDisplay();
            }
            break;
        case "percent":
            if (expression && !/[+\-*/^(]$/.test(expression)) {
                expression += "%";
                applyPreview();
            } else {
                statusMessage.textContent = "Enter a value before applying percent.";
            }
            break;
        case "open-paren":
            appendParenthesis(true);
            break;
        case "close-paren":
            appendParenthesis(false);
            break;
        case "backspace":
            deleteLastInput();
            break;
        case "second":
            toggleSecondFunctions();
            break;
    }
}

function applyPreview() {
    try {
        currentEntry = formatNumber(evaluateExpression(expression));
        statusMessage.textContent = "";
    } catch (error) {
        currentEntry = "Error";
        statusMessage.textContent = error.message;
    }
    updateExpressionLabel();
    renderDisplay();
}

function deleteLastInput() {
    statusMessage.textContent = "";
    if (justEvaluated) {
        expression = currentEntry;
        justEvaluated = false;
        lastExpressionLabel = "";
    }
    if (!expression) {
        currentEntry = "0";
        renderDisplay();
        return;
    }

    expression = expression.slice(0, -1);
    const trailingNumber = expression.match(/(?:\d+(?:\.\d*)?|\.\d+)$/);
    currentEntry = trailingNumber ? trailingNumber[0] : "0";
    updateExpressionLabel();
    renderDisplay();
}

document.getElementById("delete-digit").addEventListener("click", deleteLastInput);

function toggleSecondFunctions() {
    const secondButton = document.querySelector('[data-action="second"]');
    secondMode = !secondMode;
    secondButton.classList.toggle("is-active", secondMode);
    secondButton.setAttribute("aria-pressed", String(secondMode));

    document.querySelectorAll(".trig-key").forEach(function (button) {
        const direct = button.dataset.baseFunction;
        if (!button.dataset.baseFunction) {
            button.dataset.baseFunction = button.dataset.function;
        }
        const baseFunction = direct || button.dataset.baseFunction;
        const inverseFunction = { sin: "asin", cos: "acos", tan: "atan" }[baseFunction];
        button.dataset.function = secondMode ? inverseFunction : baseFunction;
        button.textContent = secondMode ? baseFunction + "⁻¹" : baseFunction;
    });
}

function handleMemory(action) {
    if (action === "clear") {
        memoryValue = 0;
    } else if (action === "recall") {
        expression = formatNumber(memoryValue);
        currentEntry = expression;
        justEvaluated = true;
        lastExpressionLabel = "";
    } else {
        let value;
        try {
            value = expression ? evaluateExpression(expression) : Number(currentEntry);
        } catch (error) {
            statusMessage.textContent = "Finish the expression before using memory.";
            return;
        }
        if (!Number.isFinite(value)) {
            statusMessage.textContent = "Enter a finite value before using memory.";
            return;
        }
        const nextMemory = action === "add" ? memoryValue + value : memoryValue - value;
        if (!Number.isFinite(nextMemory)) {
            statusMessage.textContent = "The memory value is outside the supported range.";
            return;
        }
        memoryValue = nextMemory;
    }
    localStorage.setItem(MEMORY_KEY, String(memoryValue));
    statusMessage.textContent = action === "clear" ? "Memory cleared." : action === "recall" ? "Memory recalled." : "Memory updated.";
    renderDisplay();
}

function setAngleMode() {
    angleMode = angleMode === "DEG" ? "RAD" : "DEG";
    localStorage.setItem(ANGLE_KEY, angleMode);
    statusMessage.textContent = "Angle mode: " + (angleMode === "DEG" ? "degrees." : "radians.");
    renderDisplay();
}

document.querySelector(".calculator-grid").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    if (button.dataset.number !== undefined) {
        enterDigit(button.dataset.number);
    } else if (button.dataset.operator) {
        appendOperator(button.dataset.operator);
    } else if (button.dataset.constant) {
        appendConstant(button.dataset.constant);
    } else if (button.dataset.function) {
        applyScientificFunction(button.dataset.function);
    } else {
        runAction(button.dataset.action);
    }
});

document.querySelector(".memory-row").addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (button) {
        handleMemory(button.dataset.memory);
    }
});

angleModeButton.addEventListener("click", setAngleMode);
historyToggle.addEventListener("click", function () {
    const isExpanded = historyToggle.getAttribute("aria-expanded") === "true";
    historyToggle.setAttribute("aria-expanded", String(!isExpanded));
    historyPanel.hidden = isExpanded;
});

document.getElementById("history-clear").addEventListener("click", function () {
    history = [];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    renderHistory();
});

historyList.addEventListener("click", function (event) {
    const button = event.target.closest("[data-history-index]");
    if (!button) {
        return;
    }
    const item = history[Number(button.dataset.historyIndex)];
    if (!item) {
        return;
    }
    expression = item.result;
    currentEntry = item.result;
    justEvaluated = true;
    lastExpressionLabel = prettify(item.expression) + " =";
    statusMessage.textContent = "Calculation restored.";
    renderDisplay();
});

document.addEventListener("keydown", function (event) {
    if (/^[0-9]$/.test(event.key)) {
        enterDigit(event.key);
    } else if (event.key === ".") {
        enterDecimal();
    } else if (["+", "-", "*", "/", "^"].includes(event.key)) {
        appendOperator(event.key);
    } else if (event.key === "(") {
        appendParenthesis(true);
    } else if (event.key === ")") {
        appendParenthesis(false);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        showResult();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (event.key === "Backspace") {
        event.preventDefault();
        deleteLastInput();
    } else if (event.key === "%") {
        runAction("percent");
    } else if (event.key === "!") {
        applyScientificFunction("factorial");
    }
});

document.querySelectorAll(".trig-key").forEach(function (button) {
    button.dataset.baseFunction = button.dataset.function;
});

renderHistory();
renderDisplay();
