const ALGO_METADATA = {
  linearSearch: {
    mode: "array",
    name: "Linear Search",
    best: "O(1)",
    average: "O(n)",
    worst: "O(n)",
    space: "O(1)",
    note: "Checks each element sequentially. Works on unsorted arrays.",
    pseudocode: [
      "for i = 0 to n - 1:",
      "  comparisons += 1",
      "  if A[i] == target:",
      "    return i  // Target Found",
      "return -1     // Not Found"
    ]
  },
  binarySearch: {
    mode: "array",
    name: "Binary Search (Requires Sorted Array)",
    best: "O(1)",
    average: "O(log n)",
    worst: "O(log n)",
    space: "O(1)",
    note: "Halves the search space at every step. Input must be sorted.",
    pseudocode: [
      "low = 0, high = n - 1",
      "while low <= high:",
      "  mid = floor((low + high) / 2)",
      "  if A[mid] == target: return mid",
      "  else if A[mid] < target: low = mid + 1",
      "  else: high = mid - 1",
      "return -1 // Not Found"
    ]
  },
  bubbleSort: {
    mode: "array",
    name: "Bubble Sort",
    best: "O(n)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    note: "Repeatedly swaps adjacent out-of-order elements; largest bubbles right.",
    pseudocode: [
      "for i = 0 to n - 2:",
      "  swapped = false",
      "  for j = 0 to n - i - 2:",
      "    if A[j] > A[j + 1]:",
      "      swap(A[j], A[j + 1]); swapped = true",
      "  if not swapped: break"
    ]
  },
  selectionSort: {
    mode: "array",
    name: "Selection Sort",
    best: "O(n²)",
    average: "O(n²)",
    worst: "O(n²)",
    space: "O(1)",
    note: "Finds the minimum element in the unsorted suffix and places it at i.",
    pseudocode: [
      "for i = 0 to n - 2:",
      "  minIdx = i",
      "  for j = i + 1 to n - 1:",
      "    if A[j] < A[minIdx]:",
      "      minIdx = j",
      "  swap(A[i], A[minIdx])"
    ]
  },
  bfs: {
    mode: "grid",
    name: "Breadth-First Search (BFS — Queue)",
    best: "O(V + E)",
    average: "O(V + E)",
    worst: "O(V + E)",
    space: "O(V)",
    note: "Explores layer-by-layer using a FIFO Queue. Guarantees shortest path.",
    pseudocode: [
      "queue.enqueue(start); visited.add(start)",
      "while queue is not empty:",
      "  curr = queue.dequeue()",
      "  if curr == target: return reconstructPath()",
      "  for each neighbor of curr:",
      "    if neighbor not wall and not visited:",
      "      visited.add(neighbor); queue.enqueue(neighbor)"
    ]
  },
  dfs: {
    mode: "grid",
    name: "Depth-First Search (DFS — Stack)",
    best: "O(V + E)",
    average: "O(V + E)",
    worst: "O(V + E)",
    space: "O(V)",
    note: "Dives deep along one branch using a LIFO Stack. Path is not guaranteed shortest.",
    pseudocode: [
      "stack.push(start)",
      "while stack is not empty:",
      "  curr = stack.pop()",
      "  if curr == target: return reconstructPath()",
      "  if curr not in visited:",
      "    visited.add(curr)",
      "    for each valid neighbor: stack.push(neighbor)"
    ]
  }
};

const STATE = {
  mode: "array",
  algorithm: "linearSearch",
  array: [],
  arraySize: 12,
  preset: "random",
  target: 42,

  rows: 11,
  cols: 17,
  startNode: { r: 5, c: 2 },
  targetNode: { r: 5, c: 14 },
  walls: new Set(),
  gridTool: "wall",
  isMouseDown: false,

  steps: [],
  currentStep: 0,
  isPlaying: false,
  timerId: null,
  speedMs: 550,

  predictMode: false,
  awaitingPrediction: false
};

const els = {
  tabArray: document.getElementById("tab-array"),
  tabGrid: document.getElementById("tab-grid"),
  algoSelect: document.getElementById("algorithm-select"),
  arrayControls: document.getElementById("array-controls"),
  gridControls: document.getElementById("grid-controls"),
  arraySize: document.getElementById("array-size"),
  arraySizeVal: document.getElementById("array-size-val"),
  datasetPreset: document.getElementById("dataset-preset"),
  targetGroup: document.getElementById("target-group"),
  searchTarget: document.getElementById("search-target"),
  btnPickExisting: document.getElementById("btn-pick-existing"),
  btnGenerateArray: document.getElementById("btn-generate-array"),
  btnRandomMaze: document.getElementById("btn-random-maze"),
  btnClearWalls: document.getElementById("btn-clear-walls"),
  predictMode: document.getElementById("predict-mode"),
  speedSlider: document.getElementById("speed-slider"),
  speedVal: document.getElementById("speed-val"),
  btnStepBack: document.getElementById("btn-step-back"),
  btnPlayPause: document.getElementById("btn-play-pause"),
  btnStepForward: document.getElementById("btn-step-forward"),
  btnReset: document.getElementById("btn-reset"),
  statusBanner: document.getElementById("status-banner"),
  legendBar: document.getElementById("legend-bar"),
  arrayStage: document.getElementById("array-stage"),
  gridStage: document.getElementById("grid-stage"),
  metricsStrip: document.getElementById("metrics-strip"),
  variablesBox: document.getElementById("variables-box"),
  pseudocodeBox: document.getElementById("pseudocode-box"),
  complexityBox: document.getElementById("complexity-box")
};


function init() {
  populateAlgorithmDropdown();
  generateArrayDataset();
  buildDefaultWalls();
  rebuildExecutionSteps();
  wireEvents();
}

function wireEvents() {
  els.tabArray.addEventListener("click", () => switchMode("array"));
  els.tabGrid.addEventListener("click", () => switchMode("grid"));

  els.algoSelect.addEventListener("change", (e) => {
    stopPlayback();
    STATE.algorithm = e.target.value;
    if (STATE.algorithm === "binarySearch" && STATE.preset !== "sorted") {
      STATE.preset = "sorted";
      els.datasetPreset.value = "sorted";
      generateArrayDataset();
    }
    updateTargetInputVisibility();
    rebuildExecutionSteps();
  });

  els.arraySize.addEventListener("input", (e) => {
    STATE.arraySize = Number(e.target.value);
    els.arraySizeVal.textContent = STATE.arraySize;
    generateArrayDataset();
    rebuildExecutionSteps();
  });

  els.datasetPreset.addEventListener("change", (e) => {
    STATE.preset = e.target.value;
    generateArrayDataset();
    rebuildExecutionSteps();
  });

  els.searchTarget.addEventListener("change", (e) => {
    STATE.target = Number(e.target.value);
    rebuildExecutionSteps();
  });

  els.btnPickExisting.addEventListener("click", () => {
    const randomVal = STATE.array[Math.floor(Math.random() * STATE.array.length)];
    STATE.target = randomVal;
    els.searchTarget.value = randomVal;
    rebuildExecutionSteps();
  });

  els.btnGenerateArray.addEventListener("click", () => {
    generateArrayDataset();
    rebuildExecutionSteps();
  });

  document.querySelectorAll(".tool-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tool-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      STATE.gridTool = btn.dataset.tool;
    });
  });

  els.btnRandomMaze.addEventListener("click", () => {
    stopPlayback();
    STATE.walls.clear();
    for (let r = 0; r < STATE.rows; r++) {
      for (let c = 0; c < STATE.cols; c++) {
        if ((r === STATE.startNode.r && c === STATE.startNode.c) ||
            (r === STATE.targetNode.r && c === STATE.targetNode.c)) continue;
        if (Math.random() < 0.26) STATE.walls.add(`${r},${c}`);
      }
    }
    rebuildExecutionSteps();
  });

  els.btnClearWalls.addEventListener("click", () => {
    stopPlayback();
    STATE.walls.clear();
    rebuildExecutionSteps();
  });

  els.predictMode.addEventListener("change", (e) => {
    STATE.predictMode = e.target.checked;
    STATE.awaitingPrediction = false;
    renderCurrentStep();
  });

  const speedMap = { 1: 1100, 2: 800, 3: 550, 4: 300, 5: 120 };
  const labelMap = { 1: "0.5x", 2: "0.75x", 3: "1.0x", 4: "1.5x", 5: "2.5x" };
  els.speedSlider.addEventListener("input", (e) => {
    const level = Number(e.target.value);
    STATE.speedMs = speedMap[level];
    els.speedVal.textContent = labelMap[level];
    if (STATE.isPlaying) {
      stopPlayback();
      startPlayback();
    }
  });

  els.btnStepBack.addEventListener("click", stepBackward);
  els.btnStepForward.addEventListener("click", stepForward);
  els.btnPlayPause.addEventListener("click", togglePlayPause);
  els.btnReset.addEventListener("click", () => {
    stopPlayback();
    STATE.currentStep = 0;
    STATE.awaitingPrediction = false;
    renderCurrentStep();
  });

  document.addEventListener("mouseup", () => {
    STATE.isMouseDown = false;
  });


  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
    if (e.key === "ArrowRight") stepForward();
    if (e.key === "ArrowLeft") stepBackward();
  });
}

function switchMode(newMode) {
  if (STATE.mode === newMode) return;
  stopPlayback();
  STATE.mode = newMode;
  STATE.awaitingPrediction = false;

  els.tabArray.classList.toggle("active", newMode === "array");
  els.tabArray.setAttribute("aria-selected", newMode === "array");
  els.tabGrid.classList.toggle("active", newMode === "grid");
  els.tabGrid.setAttribute("aria-selected", newMode === "grid");

  els.arrayControls.classList.toggle("hidden", newMode !== "array");
  els.gridControls.classList.toggle("hidden", newMode !== "grid");
  els.arrayStage.classList.toggle("hidden", newMode !== "array");
  els.gridStage.classList.toggle("hidden", newMode !== "grid");

  populateAlgorithmDropdown();
  rebuildExecutionSteps();
}

function populateAlgorithmDropdown() {
  els.algoSelect.innerHTML = "";
  const entries = Object.entries(ALGO_METADATA).filter(([, meta]) => meta.mode === STATE.mode);
  entries.forEach(([key, meta]) => {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = meta.name;
    els.algoSelect.appendChild(opt);
  });
  STATE.algorithm = entries[0][0];
  updateTargetInputVisibility();
}

function updateTargetInputVisibility() {
  const isSearch = STATE.algorithm === "linearSearch" || STATE.algorithm === "binarySearch";
  els.targetGroup.classList.toggle("hidden", !isSearch);
}

function generateArrayDataset() {
  const arr = [];
  while (arr.length < STATE.arraySize) {
    const val = Math.floor(Math.random() * 88) + 10;
    if (!arr.includes(val)) arr.push(val);
  }
  if (STATE.preset === "sorted") {
    arr.sort((a, b) => a - b);
  } else if (STATE.preset === "reverse") {
    arr.sort((a, b) => b - a);
  }
  STATE.array = arr;
  if (!arr.includes(STATE.target)) {
    STATE.target = arr[Math.floor(arr.length / 2)];
    els.searchTarget.value = STATE.target;
  }
}

function buildDefaultWalls() {
  STATE.walls.clear();
  for (let r = 2; r <= 8; r++) {
    STATE.walls.add(`${r},8`);
  }
}

function rebuildExecutionSteps() {
  stopPlayback();
  STATE.currentStep = 0;
  STATE.awaitingPrediction = false;

  switch (STATE.algorithm) {
    case "linearSearch":
      STATE.steps = traceLinearSearch([...STATE.array], STATE.target);
      break;
    case "binarySearch":
      STATE.steps = traceBinarySearch([...STATE.array], STATE.target);
      break;
    case "bubbleSort":
      STATE.steps = traceBubbleSort([...STATE.array]);
      break;
    case "selectionSort":
      STATE.steps = traceSelectionSort([...STATE.array]);
      break;
    case "bfs":
      STATE.steps = traceGridSearch("bfs");
      break;
    case "dfs":
      STATE.steps = traceGridSearch("dfs");
      break;
  }

  renderLegend();
  renderComplexityCard();
  renderCurrentStep();
}

function traceLinearSearch(arr, target) {
  const steps = [];
  let comparisons = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: [],
    pointers: {},
    line: 0,
    vars: { target, i: "-", comparisons: 0 },
    metrics: { Comparisons: 0, Checked: `0 / ${arr.length}` },
    message: `Starting Linear Search for target = ${target}.`,
    bannerType: "info"
  });

  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    const eliminated = Array.from({ length: i }, (_, idx) => idx);
    steps.push({
      array: [...arr],
      comparing: [i],
      swapping: [],
      sorted: [],
      eliminated,
      pointers: { [i]: "i" },
      predictTarget: i,
      line: 2,
      vars: { target, i, "A[i]": arr[i], comparisons },
      metrics: { Comparisons: comparisons, Checked: `${i + 1} / ${arr.length}` },
      message: `Comparing index i=${i} (value ${arr[i]}) with target ${target}.`,
      bannerType: "info"
    });

    if (arr[i] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [i],
        eliminated,
        pointers: { [i]: "FOUND" },
        line: 3,
        vars: { target, i, comparisons, result: i },
        metrics: { Comparisons: comparisons, Checked: `${i + 1} / ${arr.length}` },
        message: `Target ${target} found at index ${i} after ${comparisons} comparison(s)!`,
        bannerType: "success"
      });
      return steps;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: arr.map((_, idx) => idx),
    pointers: {},
    line: 4,
    vars: { target, comparisons, result: -1 },
    metrics: { Comparisons: comparisons, Checked: `${arr.length} / ${arr.length}` },
    message: `Target ${target} is not in the array (returned -1 after ${comparisons} comparisons).`,
    bannerType: "error"
  });
  return steps;
}

function traceBinarySearch(arr, target) {
  const steps = [];
  let low = 0;
  let high = arr.length - 1;
  let comparisons = 0;

  const isSorted = arr.every((v, idx) => idx === 0 || arr[idx - 1] <= v);
  if (!isSorted) {
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      eliminated: [],
      pointers: {},
      line: 0,
      vars: { warning: "Unsorted!" },
      metrics: { Comparisons: 0, "Remaining Space": arr.length },
      message: "Warning: Binary Search requires a sorted array! Switch preset to 'Sorted Ascending'.",
      bannerType: "error"
    });
    return steps;
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: [],
    pointers: { [low]: "low", [high]: "high" },
    line: 0,
    vars: { target, low, high, mid: "-", comparisons: 0 },
    metrics: { Comparisons: 0, "Search Space": arr.length },
    message: `Initialized search bounds: low = ${low}, high = ${high}.`,
    bannerType: "info"
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    const eliminated = arr
      .map((_, idx) => idx)
      .filter((idx) => idx < low || idx > high);

    const pointers = { [low]: "L", [high]: "H", [mid]: "MID" };

    steps.push({
      array: [...arr],
      comparing: [mid],
      swapping: [],
      sorted: [],
      eliminated,
      pointers,
      predictTarget: mid,
      line: 2,
      vars: { target, low, high, mid, "A[mid]": arr[mid], comparisons },
      metrics: { Comparisons: comparisons, "Search Space": high - low + 1 },
      message: `Calculated mid = floor((${low} + ${high}) / 2) = ${mid}. Checking A[${mid}] = ${arr[mid]}.`,
      bannerType: "info"
    });

    if (arr[mid] === target) {
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [mid],
        eliminated,
        pointers: { [mid]: "FOUND" },
        line: 3,
        vars: { target, mid, comparisons, result: mid },
        metrics: { Comparisons: comparisons, "Search Space": 1 },
        message: `Target ${target} found at index ${mid} in just ${comparisons} comparison(s)!`,
        bannerType: "success"
      });
      return steps;
    } else if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: arr.map((_, idx) => idx),
    pointers: {},
    line: 6,
    vars: { target, low, high, comparisons, result: -1 },
    metrics: { Comparisons: comparisons, "Search Space": 0 },
    message: `low > high (${low} > ${high}). Target ${target} not found.`,
    bannerType: "error"
  });
  return steps;
}

function traceBubbleSort(arr) {
  const steps = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;
  const sorted = [];

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: [],
    pointers: {},
    line: 0,
    vars: { n, i: 0, j: 0, comparisons: 0, swaps: 0 },
    metrics: { Comparisons: 0, Swaps: 0 },
    message: "Ready to run Bubble Sort. Adjacent pairs will be compared.",
    bannerType: "info"
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: [...sorted],
        eliminated: [],
        pointers: { [j]: "j", [j + 1]: "j+1" },
        predictTarget: j + 1,
        line: 3,
        vars: { i, j, "A[j]": arr[j], "A[j+1]": arr[j + 1], comparisons, swaps },
        metrics: { Comparisons: comparisons, Swaps: swaps },
        message: `Comparing A[${j}] (${arr[j]}) and A[${j + 1}] (${arr[j + 1]}).`,
        bannerType: "info"
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: [...sorted],
          eliminated: [],
          pointers: { [j]: "swap", [j + 1]: "swap" },
          line: 4,
          vars: { i, j, swapped: true, comparisons, swaps },
          metrics: { Comparisons: comparisons, Swaps: swaps },
          message: `Swapped ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}.`,
          bannerType: "info"
        });
      }
    }
    sorted.push(n - 1 - i);
    if (!swapped) {
      for (let k = 0; k < n; k++) if (!sorted.includes(k)) sorted.push(k);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: [...sorted],
        eliminated: [],
        pointers: {},
        line: 5,
        vars: { i, swapped: false, comparisons, swaps },
        metrics: { Comparisons: comparisons, Swaps: swaps },
        message: `Early exit! No swaps occurred during pass i=${i}; array is sorted.`,
        bannerType: "success"
      });
      return steps;
    }
  }

  sorted.push(0);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [...sorted],
    eliminated: [],
    pointers: {},
    line: 0,
    vars: { comparisons, swaps, status: "Done" },
    metrics: { Comparisons: comparisons, Swaps: swaps },
    message: `Bubble Sort complete! Total comparisons: ${comparisons}, Total swaps: ${swaps}.`,
    bannerType: "success"
  });
  return steps;
}

function traceSelectionSort(arr) {
  const steps = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;
  const sorted = [];

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    eliminated: [],
    pointers: {},
    line: 0,
    vars: { n, i: 0, minIdx: 0, comparisons: 0, swaps: 0 },
    metrics: { Comparisons: 0, Swaps: 0 },
    message: "Ready to run Selection Sort. Finds minimum in unsorted portion each pass.",
    bannerType: "info"
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [minIdx, j],
        swapping: [],
        sorted: [...sorted],
        eliminated: [],
        pointers: { [i]: "i", [minIdx]: "min", [j]: "j" },
        predictTarget: j,
        line: 3,
        vars: { i, minIdx, j, "A[min]": arr[minIdx], "A[j]": arr[j], comparisons, swaps },
        metrics: { Comparisons: comparisons, Swaps: swaps },
        message: `Comparing current min A[${minIdx}]=${arr[minIdx]} with A[${j}]=${arr[j]}.`,
        bannerType: "info"
      });
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
    }
    sorted.push(i);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: minIdx !== i ? [i, minIdx] : [],
      sorted: [...sorted],
      eliminated: [],
      pointers: { [i]: "placed" },
      line: 5,
      vars: { i, minIdx, comparisons, swaps },
      metrics: { Comparisons: comparisons, Swaps: swaps },
      message: `Placed minimum value ${arr[i]} into sorted position index ${i}.`,
      bannerType: "info"
    });
  }

  sorted.push(n - 1);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [...sorted],
    eliminated: [],
    pointers: {},
    line: 0,
    vars: { comparisons, swaps, status: "Done" },
    metrics: { Comparisons: comparisons, Swaps: swaps },
    message: `Selection Sort complete! Comparisons: ${comparisons}, Swaps: ${swaps}.`,
    bannerType: "success"
  });
  return steps;
}

function traceGridSearch(type) {
  const steps = [];
  const startKey = `${STATE.startNode.r},${STATE.startNode.c}`;
  const targetKey = `${STATE.targetNode.r},${STATE.targetNode.c}`;
  const frontier = [STATE.startNode];
  const visited = new Set([startKey]);
  const parent = {};

  steps.push({
    visited: new Set(),
    frontier: new Set([startKey]),
    path: new Set(),
    line: 0,
    vars: { structure: type === "bfs" ? "Queue (FIFO)" : "Stack (LIFO)", frontierSize: 1, visited: 0 },
    metrics: { "Nodes Visited": 0, "Frontier Size": 1, "Path Length": "-" },
    message: `Initialized ${type.toUpperCase()} at Start (${STATE.startNode.r}, ${STATE.startNode.c}).`,
    bannerType: "info"
  });

  const dirs = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1]
  ];

  while (frontier.length > 0) {
    const curr = type === "bfs" ? frontier.shift() : frontier.pop();
    const currKey = `${curr.r},${curr.c}`;
    visited.add(currKey);

    if (currKey === targetKey) {
      const path = new Set();
      let trace = targetKey;
      let length = 0;
      while (trace && trace !== startKey) {
        path.add(trace);
        trace = parent[trace];
        length++;
      }
      steps.push({
        visited: new Set(visited),
        frontier: new Set(),
        path,
        line: 3,
        vars: { visited: visited.size, pathLength: length },
        metrics: { "Nodes Visited": visited.size, "Frontier Size": 0, "Path Length": length },
        message: `Target reached! Visited ${visited.size} nodes; reconstructed path length = ${length} steps.`,
        bannerType: "success"
      });
      return steps;
    }

    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      const nKey = `${nr},${nc}`;
      if (
        nr >= 0 &&
        nr < STATE.rows &&
        nc >= 0 &&
        nc < STATE.cols &&
        !STATE.walls.has(nKey) &&
        !visited.has(nKey)
      ) {
        if (type === "bfs") visited.add(nKey);
        if (!parent[nKey]) parent[nKey] = currKey;
        frontier.push({ r: nr, c: nc });
      }
    }

    steps.push({
      visited: new Set(visited),
      frontier: new Set(frontier.map((n) => `${n.r},${n.c}`)),
      path: new Set(),
      predictCell: frontier.length > 0 ? `${frontier[type === "bfs" ? 0 : frontier.length - 1].r},${frontier[type === "bfs" ? 0 : frontier.length - 1].c}` : null,
      line: 6,
      vars: {
        current: `(${curr.r},${curr.c})`,
        frontierSize: frontier.length,
        visited: visited.size
      },
      metrics: {
        "Nodes Visited": visited.size,
        "Frontier Size": frontier.length,
        "Path Length": "-"
      },
      message: `Expanded (${curr.r}, ${curr.c}). Frontier now holds ${frontier.length} node(s).`,
      bannerType: "info"
    });
  }

  steps.push({
    visited: new Set(visited),
    frontier: new Set(),
    path: new Set(),
    line: 1,
    vars: { visited: visited.size, pathLength: "None" },
    metrics: { "Nodes Visited": visited.size, "Frontier Size": 0, "Path Length": "Unreachable" },
    message: `Frontier exhausted after visiting ${visited.size} nodes. Target is blocked by walls!`,
    bannerType: "error"
  });
  return steps;
}

function togglePlayPause() {
  if (STATE.isPlaying) {
    stopPlayback();
  } else {
    if (STATE.currentStep >= STATE.steps.length - 1) {
      STATE.currentStep = 0;
    }
    startPlayback();
  }
}

function startPlayback() {
  STATE.isPlaying = true;
  els.btnPlayPause.innerHTML = "&#10074;&#10074; Pause";
  STATE.timerId = setInterval(() => {
    if (STATE.currentStep < STATE.steps.length - 1) {
      stepForward(true);
    } else {
      stopPlayback();
    }
  }, STATE.speedMs);
}

function stopPlayback() {
  STATE.isPlaying = false;
  els.btnPlayPause.innerHTML = "&#9654; Play";
  if (STATE.timerId) {
    clearInterval(STATE.timerId);
    STATE.timerId = null;
  }
}

function stepForward(fromTimer = false) {
  if (STATE.currentStep >= STATE.steps.length - 1) {
    stopPlayback();
    return;
  }

  const nextIdx = STATE.currentStep + 1;
  const nextStep = STATE.steps[nextIdx];

  if (STATE.predictMode && !STATE.awaitingPrediction && (nextStep.predictTarget !== undefined || nextStep.predictCell)) {
    if (fromTimer) stopPlayback();
    STATE.awaitingPrediction = true;
    setBanner("PREDICT MODE: Click the element or grid cell you think will be evaluated next!", "predict");
    return;
  }

  STATE.awaitingPrediction = false;
  STATE.currentStep = nextIdx;
  renderCurrentStep();
}

function stepBackward() {
  stopPlayback();
  STATE.awaitingPrediction = false;
  if (STATE.currentStep > 0) {
    STATE.currentStep--;
    renderCurrentStep();
  }
}

function handlePredictionAttempt(clickedId) {
  if (!STATE.awaitingPrediction) return;
  const upcoming = STATE.steps[STATE.currentStep + 1];
  const expected = STATE.mode === "array" ? upcoming.predictTarget : upcoming.predictCell;

  if (clickedId === expected) {
    STATE.awaitingPrediction = false;
    STATE.currentStep++;
    renderCurrentStep();
    setBanner(`Correct prediction! ${upcoming.message}`, "success");
  } else {
    setBanner("Not quite — check the active variables (i, j, mid, or Queue/Stack order) and try again!", "error");
  }
}

/* =========================================================
   RENDERING ENGINE
   ========================================================= */
function renderCurrentStep() {
  const step = STATE.steps[STATE.currentStep];
  if (!step) return;

  els.btnStepBack.disabled = STATE.currentStep === 0;
  els.btnStepForward.disabled = STATE.currentStep >= STATE.steps.length - 1;

  if (!STATE.awaitingPrediction) {
    setBanner(
      `[Step ${STATE.currentStep + 1}/${STATE.steps.length}] ${step.message}`,
      step.bannerType
    );
  }

  if (STATE.mode === "array") {
    renderArrayStage(step);
  } else {
    renderGridStage(step);
  }

  renderMetrics(step.metrics);
  renderVariables(step.vars);
  renderPseudocode(step.line);
}

function setBanner(text, type = "info") {
  els.statusBanner.textContent = text;
  els.statusBanner.className = `status-banner ${type}`;
}

function renderLegend() {
  const items =
    STATE.mode === "array"
      ? [
          { label: "Unprocessed", color: "var(--state-default)" },
          { label: "Comparing", color: "var(--state-compare)" },
          { label: "Swapping", color: "var(--state-swap)" },
          { label: "Sorted / Found", color: "var(--state-sorted)" }
        ]
      : [
          { label: "Start (S)", color: "var(--state-start)" },
          { label: "Target (T)", color: "var(--state-target)" },
          { label: "Frontier (Queue/Stack)", color: "var(--state-frontier)" },
          { label: "Visited", color: "var(--state-compare)" },
          { label: "Final Path", color: "var(--state-swap)" },
          { label: "Wall", color: "var(--state-wall)" }
        ];

  els.legendBar.innerHTML = items
    .map(
      (it) =>
        `<span class="legend-item"><i class="legend-swatch" style="background:${it.color}"></i>${it.label}</span>`
    )
    .join("");
}

function renderArrayStage(step) {
  els.arrayStage.innerHTML = "";
  const maxVal = Math.max(...step.array, 100);

  step.array.forEach((val, idx) => {
    const slot = document.createElement("div");
    slot.className = "array-slot";
    slot.setAttribute("role", "button");
    slot.setAttribute("tabindex", "0");
    slot.setAttribute("aria-label", `Index ${idx}, Value ${val}`);
    slot.addEventListener("click", () => handlePredictionAttempt(idx));

    const bar = document.createElement("div");
    bar.className = "array-bar";
    if (step.comparing.includes(idx)) bar.classList.add("comparing");
    if (step.swapping.includes(idx)) bar.classList.add("swapping");
    if (step.sorted.includes(idx)) bar.classList.add("sorted");
    if (step.eliminated.includes(idx)) bar.classList.add("eliminated");

    bar.style.height = `${Math.max(36, Math.round((val / maxVal) * 240))}px`;
    bar.textContent = val;

    const indexLabel = document.createElement("span");
    indexLabel.className = "array-index";
    indexLabel.textContent = `[${idx}]`;

    const pointerLabel = document.createElement("span");
    pointerLabel.className = "array-pointer";
    pointerLabel.textContent = step.pointers[idx] || "";

    slot.append(bar, indexLabel, pointerLabel);
    els.arrayStage.appendChild(slot);
  });
}

function renderGridStage(step) {
  els.gridStage.innerHTML = "";
  const board = document.createElement("div");
  board.className = "grid-board";
  board.style.gridTemplateColumns = `repeat(${STATE.cols}, 28px)`;

  for (let r = 0; r < STATE.rows; r++) {
    for (let c = 0; c < STATE.cols; c++) {
      const key = `${r},${c}`;
      const cell = document.createElement("div");
      cell.className = "grid-cell";

      const isStart = r === STATE.startNode.r && c === STATE.startNode.c;
      const isTarget = r === STATE.targetNode.r && c === STATE.targetNode.c;

      if (isStart) {
        cell.classList.add("start");
        cell.textContent = "S";
      } else if (isTarget) {
        cell.classList.add("target");
        cell.textContent = "T";
      } else if (STATE.walls.has(key)) {
        cell.classList.add("wall");
      } else if (step.path.has(key)) {
        cell.classList.add("path");
        cell.textContent = "•";
      } else if (step.frontier.has(key)) {
        cell.classList.add("frontier");
      } else if (step.visited.has(key)) {
        cell.classList.add("visited");
      }

      cell.addEventListener("mousedown", () => {
        if (STATE.awaitingPrediction) {
          handlePredictionAttempt(key);
          return;
        }
        STATE.isMouseDown = true;
        applyGridTool(r, c);
      });

      cell.addEventListener("mouseenter", () => {
        if (STATE.isMouseDown && STATE.gridTool === "wall") {
          applyGridTool(r, c);
        }
      });

      board.appendChild(cell);
    }
  }

  els.gridStage.appendChild(board);
}

function applyGridTool(r, c) {
  const key = `${r},${c}`;
  if (STATE.gridTool === "start") {
    if (!STATE.walls.has(key) && !(r === STATE.targetNode.r && c === STATE.targetNode.c)) {
      STATE.startNode = { r, c };
      rebuildExecutionSteps();
    }
  } else if (STATE.gridTool === "target") {
    if (!STATE.walls.has(key) && !(r === STATE.startNode.r && c === STATE.startNode.c)) {
      STATE.targetNode = { r, c };
      rebuildExecutionSteps();
    }
  } else {
    if ((r === STATE.startNode.r && c === STATE.startNode.c) ||
        (r === STATE.targetNode.r && c === STATE.targetNode.c)) return;
    if (STATE.walls.has(key)) STATE.walls.delete(key);
    else STATE.walls.add(key);
    rebuildExecutionSteps();
  }
}

function renderMetrics(metrics) {
  els.metricsStrip.innerHTML = Object.entries(metrics)
    .map(
      ([k, v]) => `
      <div class="metric-card">
        <div class="metric-label">${k}</div>
        <div class="metric-value">${v}</div>
      </div>`
    )
    .join("");
}

function renderVariables(vars) {
  els.variablesBox.innerHTML = Object.entries(vars)
    .map(
      ([k, v]) => `
      <div class="var-pill">
        <span class="var-name">${k}</span>
        <span class="var-val">${v}</span>
      </div>`
    )
    .join("");
}

function renderPseudocode(activeLine) {
  const lines = ALGO_METADATA[STATE.algorithm].pseudocode;
  els.pseudocodeBox.innerHTML = lines
    .map(
      (code, idx) =>
        `<span class="code-line ${idx === activeLine ? "active" : ""}">${idx + 1}. ${code}</span>`
    )
    .join("");
}

function renderComplexityCard() {
  const meta = ALGO_METADATA[STATE.algorithm];
  els.complexityBox.innerHTML = `
    <p><strong>Time:</strong> Best ${meta.best} | Avg ${meta.average} | Worst ${meta.worst}</p>
    <p><strong>Auxiliary Space:</strong> ${meta.space}</p>
    <p>${meta.note}</p>
  `;
}

init();