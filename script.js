const container = document.getElementById("container");
const algorithmSelect = document.getElementById("algorithm");
const sizeInput = document.getElementById("size");
const speedInput = document.getElementById("speed");
const sizeValue = document.getElementById("sizeValue");
const speedValue = document.getElementById("speedValue");
const generateButton = document.getElementById("generate");
const playButton = document.getElementById("play");
const pauseButton = document.getElementById("pause");
const stepButton = document.getElementById("step");
const comparisonsEl = document.getElementById("comparisons");
const swapsEl = document.getElementById("swaps");
const statusEl = document.getElementById("status");
const complexityEl = document.getElementById("complexity");

let array = [];
let operations = [];
let isRunning = false;
let isPaused = false;
let timerId = null;

let stats = {
    comparisons: 0,
    swaps: 0,
};

generateArray();
wireEvents();

function wireEvents() {
    sizeInput.addEventListener("input", () => {
        sizeValue.textContent = sizeInput.value;
        generateArray();
    });

    speedInput.addEventListener("input", () => {
        speedValue.textContent = speedInput.value;
    });

    generateButton.addEventListener("click", generateArray);
    playButton.addEventListener("click", play);
    pauseButton.addEventListener("click", togglePause);
    stepButton.addEventListener("click", stepOnce);

    sizeValue.textContent = sizeInput.value;
    speedValue.textContent = speedInput.value;
    updateStatus("Idle");
}

function generateArray() {
    stopAnimation();
    const count = Number(sizeInput.value);
    array = [];
    for (let i = 0; i < count; i++) {
        array.push(Math.random());
    }
    operations = [];
    resetStats();
    updateComplexity("-");
    showBars();
    updateStatus("Idle");
}

function play() {
    if (!operations.length) {
        operations = buildOperations(algorithmSelect.value, array.slice());
    }
    if (!operations.length) {
        finishAnimation();
        return;
    }
    isRunning = true;
    isPaused = false;
    pauseButton.textContent = "Pause";
    updateStatus("Running");
    setControlsState();
    animate();
}

function animate() {
    if (!isRunning || isPaused) {
        return;
    }
    if (operations.length === 0) {
        finishAnimation();
        return;
    }

    const op = operations.shift();
    executeOperation(op);

    timerId = setTimeout(animate, Number(speedInput.value));
}

function executeOperation(op) {
    if (op.type === "compare") {
        stats.comparisons += 1;
        updateStats();
        showBars(op.indices, "compare");
        return;
    }

    if (op.type === "swap") {
        const [i, j] = op.indices;
        [array[i], array[j]] = [array[j], array[i]];
        stats.swaps += 1;
        updateStats();
        showBars(op.indices, "swap");
    }
}

function togglePause() {
    if (!isRunning) {
        return;
    }

    isPaused = !isPaused;
    pauseButton.textContent = isPaused ? "Resume" : "Pause";
    updateStatus(isPaused ? "Paused" : "Running");

    if (!isPaused) {
        animate();
    }
}

function stepOnce() {
    if (isRunning && !isPaused) {
        return;
    }

    if (!operations.length) {
        operations = buildOperations(algorithmSelect.value, array.slice());
        updateStatus("Step Mode");
    }

    if (!operations.length) {
        finishAnimation();
        return;
    }

    isRunning = true;
    isPaused = true;
    setControlsState();
    pauseButton.textContent = "Resume";

    const op = operations.shift();
    executeOperation(op);

    if (!operations.length) {
        finishAnimation();
    }
}

function finishAnimation() {
    stopAnimation();
    showBars([], "sorted");
    updateComplexity(getComplexityText(algorithmSelect.value));
    updateStatus("Sorted");
}

function stopAnimation() {
    isRunning = false;
    isPaused = false;
    clearTimeout(timerId);
    timerId = null;
    pauseButton.textContent = "Pause";
    setControlsState();
}

function setControlsState() {
    const locked = isRunning && !isPaused;
    generateButton.disabled = locked;
    sizeInput.disabled = locked;
    algorithmSelect.disabled = locked;
    playButton.disabled = locked;
    stepButton.disabled = locked;
    pauseButton.disabled = !isRunning;
}

function resetStats() {
    stats = { comparisons: 0, swaps: 0 };
    updateStats();
}

function updateStats() {
    comparisonsEl.textContent = stats.comparisons;
    swapsEl.textContent = stats.swaps;
}

function updateStatus(text) {
    statusEl.textContent = text;
}

function updateComplexity(text) {
    complexityEl.textContent = text;
}

function getComplexityText(algorithm) {
    if (algorithm === "selection") {
        return "Best O(n^2), Avg O(n^2), Worst O(n^2)";
    }
    if (algorithm === "insertion") {
        return "Best O(n), Avg O(n^2), Worst O(n^2)";
    }
    return "Best O(n), Avg O(n^2), Worst O(n^2)";
}

function buildOperations(algorithm, input) {
    if (algorithm === "selection") {
        return selectionSortOps(input);
    }
    if (algorithm === "insertion") {
        return insertionSortOps(input);
    }
    return bubbleSortOps(input);
}

function bubbleSortOps(input) {
    const ops = [];
    let swapped;
    do {
        swapped = false;
        for (let i = 1; i < input.length; i++) {
            ops.push({ type: "compare", indices: [i - 1, i] });
            if (input[i - 1] > input[i]) {
                [input[i - 1], input[i]] = [input[i], input[i - 1]];
                ops.push({ type: "swap", indices: [i - 1, i] });
                swapped = true;
            }
        }
    } while (swapped);
    return ops;
}

function selectionSortOps(input) {
    const ops = [];
    for (let i = 0; i < input.length - 1; i++) {
        let min = i;
        for (let j = i + 1; j < input.length; j++) {
            ops.push({ type: "compare", indices: [min, j] });
            if (input[j] < input[min]) {
                min = j;
            }
        }
        if (min !== i) {
            [input[i], input[min]] = [input[min], input[i]];
            ops.push({ type: "swap", indices: [i, min] });
        }
    }
    return ops;
}

function insertionSortOps(input) {
    const ops = [];
    for (let i = 1; i < input.length; i++) {
        let j = i;
        while (j > 0) {
            ops.push({ type: "compare", indices: [j - 1, j] });
            if (input[j - 1] <= input[j]) {
                break;
            }
            [input[j - 1], input[j]] = [input[j], input[j - 1]];
            ops.push({ type: "swap", indices: [j - 1, j] });
            j--;
        }
    }
    return ops;
}

function showBars(activeIndices = [], mode = "") {
    container.innerHTML = "";
    const barWidth = Math.max(4, Math.floor((container.clientWidth - 20) / array.length) - 2);

    for (let i = 0; i < array.length; i++) {
        const bar = document.createElement("div");
        bar.style.height = array[i] * 100 + "%";
        bar.style.width = `${barWidth}px`;
        bar.classList.add("bar");

        if (mode === "sorted") {
            bar.classList.add("sorted");
        } else if (activeIndices.includes(i) && mode) {
            bar.classList.add(mode);
        }

        container.appendChild(bar);
    }
}