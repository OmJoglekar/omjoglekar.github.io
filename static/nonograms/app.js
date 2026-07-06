// ==========================================
// 1. STATE MANAGEMENT & GLOBALS
// ==========================================
let currentRows = 0;
let currentCols = 0;
let appMode = 'maker'; 
let expectedSolution = null; 
let solutionsCount = 0;
let firstSolutionGrid = null;
let undoStack = []; 
let redoStack = []; 
let solverStartTime = 0; // NEW: Tracks how long the solver has been running
let solverAborted = false; // NEW: Kill-switch for the solver
let timerInterval = null;
let timeElapsed = 0;
let timerStartTime = 0;
let isPaused = false;
let isDragging = false; // NEW: Tracks if the mouse is held down
let dragMode = null;

// ==========================================
// 1.5. PERSISTENT SAVE ENGINE
// ==========================================

// Check for a saved game as soon as the page loads
window.onload = function() {
    if (localStorage.getItem('nonogramSave')) {
        document.getElementById('resume-btn').classList.remove('hidden');
    }
};

function persistCurrentGame() {
    // We only save if they are actively playing a puzzle
    if (appMode !== 'player' || !expectedSolution) return;
    
    const saveData = {
        currentRows,
        currentCols,
        expectedSolution,
        timeElapsed,
        gridState: getCurrentGridState()
    };
    localStorage.setItem('nonogramSave', JSON.stringify(saveData));
    document.getElementById('resume-btn').classList.remove('hidden');
}

function clearSavedGame() {
    localStorage.removeItem('nonogramSave');
    document.getElementById('resume-btn').classList.add('hidden');
}

function resumeGame() {
    const saveData = JSON.parse(localStorage.getItem('nonogramSave'));
    if (!saveData) return;

    // 1. Restore global variables
    appMode = 'player';
    currentRows = saveData.currentRows;
    currentCols = saveData.currentCols;
    expectedSolution = saveData.expectedSolution;
    timeElapsed = saveData.timeElapsed;

    // 2. Recalculate constraints so the labels can be drawn
    let rowConstraints = [];
    for (let i = 0; i < currentRows; i++) rowConstraints.push(calculateBlocks(expectedSolution[i]));
    
    let colConstraints = [];
    for (let j = 0; j < currentCols; j++) {
        let col = [];
        for(let i=0; i<currentRows; i++) col.push(expectedSolution[i][j]);
        colConstraints.push(calculateBlocks(col));
    }

    // 3. Switch UI to the active game state
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    document.getElementById('maker-buttons').classList.add('hidden');
    document.getElementById('player-buttons').classList.remove('hidden');
    document.getElementById('timer-display').classList.remove('hidden');
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('nonogram-wrapper').classList.remove('hidden');
    
    // 4. Generate the board and apply the saved cells
    setupPlayGrid(rowConstraints, colConstraints);
    applyState(saveData.gridState);
    undoStack = [];
    redoStack = [];

    // 5. Restart the timer
    isPaused = false;
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('pause-btn').innerText = "Pause";
    
    let m = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
    let s = (timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').innerText = `${m}:${s}`;
    
    clearInterval(timerInterval);
    timerStartTime = Date.now() - (timeElapsed * 1000);
    timerInterval = setInterval(updateTimer, 1000);
}

// ==========================================
// 2. ROUTING & UI SWITCHING
// ==========================================

function toggleTheme() {
    const htmlElement = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');
    
    // Check if we are currently in dark mode
    if (htmlElement.getAttribute('data-theme') === 'dark') {
        htmlElement.removeAttribute('data-theme');
        themeBtn.innerText = "🌙"; // Switch icon back to moon
    } else {
        htmlElement.setAttribute('data-theme', 'dark');
        themeBtn.innerText = "☀️"; // Switch icon to sun
    }
}


function goToHome() {
    clearInterval(timerInterval); // Stop timer if running
    document.getElementById('home-screen').classList.remove('hidden');
    document.getElementById('setup-screen').classList.add('hidden');
    document.getElementById('play-options-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.add('hidden');
    document.getElementById('rules-screen').classList.add('hidden');
    document.getElementById('strategies-screen').classList.add('hidden');
}

function goToRules() {
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('strategies-screen').classList.add('hidden');
    document.getElementById('rules-screen').classList.remove('hidden');
}

function goToStrategies() {
    document.getElementById('rules-screen').classList.add('hidden');
    document.getElementById('strategies-screen').classList.remove('hidden');
}

function goToSetup(mode) {
    appMode = mode;
    document.getElementById('setup-title').innerText = mode === 'maker' ? "Maker: Enter Grid Size" : "Player: Enter Grid Size";
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('setup-screen').classList.remove('hidden');
    document.getElementById('main-screen').classList.add('hidden');
}

function handleSetupNext() {
    currentRows = parseInt(document.getElementById('grid-rows').value);
    currentCols = parseInt(document.getElementById('grid-cols').value);
    document.getElementById('setup-screen').classList.add('hidden');
    
    if (appMode === 'maker') {
        document.getElementById('main-screen').classList.remove('hidden');
        document.getElementById('maker-buttons').classList.remove('hidden');
        document.getElementById('player-buttons').classList.add('hidden');
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('timer-display').classList.add('hidden');
        document.getElementById('nonogram-wrapper').classList.remove('hidden'); // Ensure visible
        document.getElementById('main-title').innerText = "Nonogram Creator & Solver";
        
        generateGrid(currentRows, currentCols);
        setupLabelZones(currentRows, currentCols);
    } else {
        document.getElementById('play-options-screen').classList.remove('hidden');
    }
}

// --- UNDO / REDO ENGINE ---
function getCurrentGridState() {
    let state = [];
    for (let i = 0; i < currentRows; i++) {
        let row = [];
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            if (cell.classList.contains('shaded')) row.push(1);
            else if (cell.classList.contains('crossed')) row.push(2);
            else row.push(0);
        }
        state.push(row);
    }
    return state;
}

function saveState() {
    undoStack.push(getCurrentGridState());
    redoStack = []; // Clear redo timeline when a new action is taken
}

function applyState(state) {
    for (let i = 0; i < currentRows; i++) {
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            cell.classList.remove('shaded', 'crossed', 'empty');
            if (state[i][j] === 1) cell.classList.add('shaded');
            else if (state[i][j] === 2) cell.classList.add('crossed');
        }
    }
}

function undo() {
    if (undoStack.length === 0) return;
    redoStack.push(getCurrentGridState());
    applyState(undoStack.pop());
    persistCurrentGame(); // <-- NEW
}

function redo() {
    if (redoStack.length === 0) return;
    undoStack.push(getCurrentGridState());
    applyState(redoStack.pop());
    persistCurrentGame(); // <-- NEW
}

// ==========================================
// 3. CORE GRID & UI SETUP
// ==========================================
function generateGrid(rows, cols) {
    const container = document.getElementById('grid-container');
    container.innerHTML = ''; 

    for (let i = 0; i < rows; i++) {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'grid-row';
        
        for (let j = 0; j < cols; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            // 1. Mouse Down (Starts the drag stroke)
            cell.addEventListener('mousedown', function(e) {
                // Prevent the browser from trying to "drag and drop" the HTML element
                e.preventDefault(); 
                
                // Save ONE state snapshot for the entire stroke
                if (appMode === 'player') saveState(); 
                
                isDragging = true;

                // Determine the target mode based on what was just clicked
                if (appMode === 'maker') {
                    dragMode = this.classList.contains('shaded') ? 'empty' : 'shaded';
                } else {
                    // Player cycle: empty -> shaded -> crossed -> empty
                    if (this.classList.contains('shaded')) dragMode = 'crossed';
                    else if (this.classList.contains('crossed')) dragMode = 'empty';
                    else dragMode = 'shaded';
                }
                
                applyDragState(this, dragMode);
            });
            
            // 2. Mouse Enter (Paints the cells while sweeping)
            cell.addEventListener('mouseenter', function() {
                if (isDragging) {
                    applyDragState(this, dragMode);
                }
            });
            
            rowDiv.appendChild(cell);
        }
        container.appendChild(rowDiv);
    }
}

/** Helper function to apply the drag state cleanly */
function applyDragState(cell, mode) {
    if (appMode === 'maker') {
        if (mode === 'shaded') cell.classList.add('shaded');
        else cell.classList.remove('shaded');
    } else {
        cell.classList.remove('shaded', 'crossed');
        if (mode === 'shaded') cell.classList.add('shaded');
        else if (mode === 'crossed') cell.classList.add('crossed');
    }
}

function setupLabelZones(rows, cols) {
    const rowLabelsContainer = document.getElementById('row-labels');
    const colLabelsContainer = document.getElementById('col-labels');
    rowLabelsContainer.innerHTML = '';
    colLabelsContainer.innerHTML = '';

    for (let i = 0; i < rows; i++) {
        const rowLabel = document.createElement('div');
        rowLabel.className = 'label-zone row-label-zone';
        rowLabel.id = `row-label-${i}`;
        rowLabelsContainer.appendChild(rowLabel);
    }

    for (let j = 0; j < cols; j++) {
        const colLabel = document.createElement('div');
        colLabel.className = 'label-zone col-label-zone';
        colLabel.id = `col-label-${j}`;
        colLabelsContainer.appendChild(colLabel);
    }
}

function attachLabelListeners() {
    const labelSpans = document.querySelectorAll('.label-zone span');
    labelSpans.forEach(span => {
        span.addEventListener('click', function() {
            // Only let them cross off numbers if they are actually playing
            if (appMode === 'player') {
                this.classList.toggle('completed-label');
            }
        });
    });
}

function clearGrid() {
    const allCells = document.querySelectorAll('.cell');
    allCells.forEach(cell => {
        cell.classList.remove('shaded', 'empty', 'crossed'); 
    });
    
    undoStack = [];
    redoStack = [];
    
    if (appMode === 'player') {
        // Manually wipe the player's crossed-out numbers
        const allSpans = document.querySelectorAll('.label-zone span');
        allSpans.forEach(span => span.classList.remove('completed-label'));
    }
}

/** Helper function to turn a 1D array of 0s and 1s into Nonogram label blocks */
function calculateBlocks(lineArray) {
    let counts = [];
    let currentCount = 0;
    for (let val of lineArray) {
        if (val === 1) {
            currentCount++;
        } else if (currentCount > 0) {
            counts.push(currentCount);
            currentCount = 0;
        }
    }
    if (currentCount > 0) counts.push(currentCount);
    if (counts.length === 0) counts.push(0);
    return counts;
}

/** Helper to push calculated constraints to the UI when playing */
function setupPlayGrid(rowConstraints, colConstraints) {
    document.getElementById('main-title').innerText = "Play The Random Nonogram Below!";
    generateGrid(currentRows, currentCols);
    setupLabelZones(currentRows, currentCols);
    
    for (let i = 0; i < currentRows; i++) {
        document.getElementById(`row-label-${i}`).innerHTML = rowConstraints[i].map(n => `<span>${n}</span>`).join(' ');
    }
    for (let j = 0; j < currentCols; j++) {
        document.getElementById(`col-label-${j}`).innerHTML = colConstraints[j].map(n => `<span>${n}</span>`).join('<br>');
    }
    
    attachLabelListeners();
}

// ==========================================
// 4. MAKER MECHANICS
// ==========================================
function generateLabels() {
    const shadedCells = document.querySelectorAll('.shaded');
    if (shadedCells.length === 0) {
        alert("Please shade at least one cell.");
        return;
    }

    expectedSolution = [];
    for (let i = 0; i < currentRows; i++) {
        let rowArray = [];
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            rowArray.push(cell.classList.contains('shaded') ? 1 : 0);
        }
        expectedSolution.push(rowArray);
        
        const counts = calculateBlocks(rowArray);
        document.getElementById(`row-label-${i}`).innerHTML = counts.map(n => `<span>${n}</span>`).join(' ');
    }

    for (let j = 0; j < currentCols; j++) {
        let colArray = [];
        for (let i = 0; i < currentRows; i++) {
            colArray.push(expectedSolution[i][j]);
        }
        const counts = calculateBlocks(colArray);
        document.getElementById(`col-label-${j}`).innerHTML = counts.map(n => `<span>${n}</span>`).join('<br>');
    }
    
    attachLabelListeners();
}

function exportDesign() {
    let gridData = [];
    for (let i = 0; i < currentRows; i++) {
        let row = [];
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            row.push(cell.classList.contains('shaded') ? 1 : 0);
        }
        gridData.push(row);
    }
    const jsonString = JSON.stringify(gridData);
    prompt("Copy this design code:", jsonString);
}

function importDesign() {
    const data = prompt("Paste your design code here:");
    if (!data) return;

    try {
        const gridData = JSON.parse(data);
        if (gridData.length !== currentRows || gridData[0].length !== currentCols) {
            alert("Error: Dimensions of the imported design do not match your current grid size!");
            return;
        }

        clearGrid();
        for (let i = 0; i < currentRows; i++) {
            for (let j = 0; j < currentCols; j++) {
                if (gridData[i][j] === 1) {
                    const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                    cell.classList.add('shaded');
                }
            }
        }
    } catch (e) {
        alert("Error: Invalid design code!");
    }
}

function solveGrid() {
    const firstRowText = document.getElementById('row-label-0').innerText;
    if (!firstRowText) {
        alert("Please click 'Add Up' to generate the puzzle constraints first!");
        return;
    }

    const rowConstraints = [];
    for (let i = 0; i < currentRows; i++) {
        const text = document.getElementById(`row-label-${i}`).innerText.trim();
        // Regex split handles the spans safely
        rowConstraints.push(text ? text.split(/\s+/).map(Number) : [0]);
    }

    const colConstraints = [];
    for (let j = 0; j < currentCols; j++) {
        const text = document.getElementById(`col-label-${j}`).innerText.trim();
        colConstraints.push(text ? text.split(/\s+/).map(Number) : [0]);
    }

    let initialRowPerms = rowConstraints.map(blocks => generateLinePermutations(currentCols, blocks));
    let initialColPerms = colConstraints.map(blocks => generateLinePermutations(currentRows, blocks));

    // Reset trackers and set up the safety valve
    solutionsCount = 0;
    firstSolutionGrid = null;
    solverStartTime = Date.now(); // Reset timer
    solverAborted = false;        // Reset kill-switch

    solveDFS(initialRowPerms, initialColPerms);

    // Evaluate results including the new timeout state
    if (solverAborted) {
        alert("This design is too mathematically complex to check in the browser (Timeout). Try adding a few more anchoring blocks!");
    } else if (solutionsCount === 0) {
        alert("No solution exists for these constraints!");
    } else if (solutionsCount === 1) {
        alert("Unique solution!");
    } else {
        alert("There are multiple solutions.");
    }
}

// ==========================================
// 5. PLAYER MECHANICS
// ==========================================
function importAndPlay() {
    const data = prompt("Paste your puzzle code here:");
    if (!data) return;

    try {
        const gridData = JSON.parse(data);
        if (gridData.length !== currentRows || gridData[0].length !== currentCols) {
            alert("Error: Dimensions of the imported design do not match your current grid size!");
            return;
        }

        expectedSolution = gridData;
        
        let rowConstraints = [];
        for (let i = 0; i < currentRows; i++) rowConstraints.push(calculateBlocks(gridData[i]));
        
        let colConstraints = [];
        for (let j = 0; j < currentCols; j++) {
            let col = [];
            for(let i=0; i<currentRows; i++) col.push(gridData[i][j]);
            colConstraints.push(calculateBlocks(col));
        }

        document.getElementById('play-options-screen').classList.add('hidden');
        document.getElementById('main-screen').classList.remove('hidden');
        document.getElementById('maker-buttons').classList.add('hidden');
        document.getElementById('player-buttons').classList.remove('hidden');
        
        setupPlayGrid(rowConstraints, colConstraints);

        // --- NEW: Hide the board and show the Start button ---
        document.getElementById('nonogram-wrapper').classList.add('hidden');
        document.getElementById('player-buttons').classList.add('hidden');
        document.getElementById('timer-display').classList.add('hidden');
        document.getElementById('start-screen').classList.remove('hidden');

    } catch (e) {
        alert("Error: Invalid design code!");
    }
}

function generateRandomGame() {
    document.getElementById('play-options-screen').classList.add('hidden');
    document.getElementById('main-screen').classList.remove('hidden');
    document.getElementById('maker-buttons').classList.add('hidden');
    document.getElementById('player-buttons').classList.remove('hidden');
    document.getElementById('main-title').innerText = "Generating Unique Puzzle...";
    
    document.getElementById('grid-container').innerHTML = '';
    document.getElementById('row-labels').innerHTML = '';
    document.getElementById('col-labels').innerHTML = '';

    setTimeout(() => {
        const totalCells = currentRows * currentCols;
        const minShaded = Math.floor(totalCells * 0.4); 
        const maxShaded = Math.floor(totalCells * 0.6); 

        // THE HEURISTIC: A grid is only "complex" if it is large AND its shortest side is >= 10
        const isComplexGrid = Math.min(currentRows, currentCols) >= 10 && (totalCells >= 225);

        let attempts = 0;
        let uniqueFound = false;
        let bestGrid = null;
        let rowConstraints = [];
        let colConstraints = [];

        while (attempts < 20 && !uniqueFound) {
            attempts++;
            bestGrid = Array(currentRows).fill(0).map(() => Array(currentCols).fill(0));
            let shadedCount = 0;
            let target = Math.floor(Math.random() * (maxShaded - minShaded + 1)) + minShaded;

            while (shadedCount < target) {
                if (isComplexGrid) {
                    // THE CHUNKY GENERATOR (For massive, square-ish boards)
                    let blockW = Math.floor(Math.random() * 4) + 1; 
                    let blockH = Math.floor(Math.random() * 4) + 1; 
                    let r = Math.floor(Math.random() * currentRows);
                    let c = Math.floor(Math.random() * currentCols);

                    for (let i = r; i < r + blockH && i < currentRows; i++) {
                        for (let j = c; j < c + blockW && j < currentCols; j++) {
                            // Ensure we don't accidentally overshoot the target count
                            if (bestGrid[i][j] === 0 && shadedCount < target) {
                                bestGrid[i][j] = 1;
                                shadedCount++;
                            }
                        }
                    }
                } else {
                    // THE OG NOISE GENERATOR (For 5x5s, or long skinny boards like 75x3)
                    let r = Math.floor(Math.random() * currentRows);
                    let c = Math.floor(Math.random() * currentCols);
                    if (bestGrid[r][c] === 0) {
                        bestGrid[r][c] = 1;
                        shadedCount++;
                    }
                }
            }

            rowConstraints = [];
            for (let i = 0; i < currentRows; i++) rowConstraints.push(calculateBlocks(bestGrid[i]));
            
            colConstraints = [];
            for (let j = 0; j < currentCols; j++) {
                let col = [];
                for(let i=0; i<currentRows; i++) col.push(bestGrid[i][j]);
                colConstraints.push(calculateBlocks(col));
            }

            let rowPerms = rowConstraints.map(blocks => generateLinePermutations(currentCols, blocks));
            let colPerms = colConstraints.map(blocks => generateLinePermutations(currentRows, blocks));

            solutionsCount = 0; 
            firstSolutionGrid = null;
            solverStartTime = Date.now(); 
            solverAborted = false;
            
            solveDFS(rowPerms, colPerms); 

            if (!solverAborted && solutionsCount === 1) {
                uniqueFound = true;
            }
        }

        if (!uniqueFound) {
            alert("Could not generate a perfectly unique random puzzle after 20 attempts. Please click 'Random Puzzle' again!");
            goToSetup('player');
            return;
        }

        expectedSolution = bestGrid;
        setupPlayGrid(rowConstraints, colConstraints);

        // Hide the board and show the Start button
        document.getElementById('nonogram-wrapper').classList.add('hidden');
        document.getElementById('player-buttons').classList.add('hidden');
        document.getElementById('timer-display').classList.add('hidden');
        document.getElementById('start-screen').classList.remove('hidden');

    }, 50);
}

function checkPlayerAnswer() {
    let isCorrect = true;
    for (let i = 0; i < currentRows; i++) {
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            const isShaded = cell.classList.contains('shaded') ? 1 : 0;
            
            if (isShaded !== expectedSolution[i][j]) {
                isCorrect = false;
                break;
            }
        }
        if (!isCorrect) break; 
    }
    
    if (isCorrect) {
        // Stop the clock!
        clearInterval(timerInterval);
        clearSavedGame();
        
        // Format the final time
        let m = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
        let s = (timeElapsed % 60).toString().padStart(2, '0');
        
        // Announce the win and the time
        alert(`Perfect! You solved it!\n\nTime taken: ${m}:${s}`);
    } else {
        alert("Not quite right yet. Keep checking those constraints!");
    }
}

function checkProgress() {
    let mistakeFound = false;
    
    for (let i = 0; i < currentRows; i++) {
        for (let j = 0; j < currentCols; j++) {
            const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
            const isShaded = cell.classList.contains('shaded');
            
            // Check ONLY if the player shaded a box that should actually be empty
            if (isShaded && expectedSolution[i][j] === 0) {
                mistakeFound = true;
                break;
            }
        }
        if (mistakeFound) break;
    }
    
    if (mistakeFound) {
        alert("Oopsie! There is a mistake in your deductions so far. Better double-check your logic!");
    } else {
        alert("Spot on! Everything you have filled in so far is absolutely correct. Keep going!");
    }
}

function showSolution() {
    clearSavedGame();
    clearGrid();
    for (let i = 0; i < currentRows; i++) {
        for (let j = 0; j < currentCols; j++) {
            if (expectedSolution[i][j] === 1) {
                const cell = document.querySelector(`.cell[data-row="${i}"][data-col="${j}"]`);
                cell.classList.add('shaded');
            }
        }
    }
}

// ==========================================
// 6. THE MATH & SOLVER ENGINE
// ==========================================
function generateLinePermutations(length, blocks) {
    if (blocks.length === 1 && blocks[0] === 0) {
        return [Array(length).fill(0)];
    }

    const permutations = [];

    function backtrack(blockIndex, currentPosition, currentPath) {
        if (blockIndex === blocks.length) {
            const remaining = length - currentPosition;
            const finalPath = currentPath.concat(Array(remaining).fill(0));
            permutations.push(finalPath);
            return;
        }

        const currentBlock = blocks[blockIndex];
        let minSpacesNeeded = 0;
        for (let i = blockIndex + 1; i < blocks.length; i++) {
            minSpacesNeeded += blocks[i] + 1;
        }

        const maxStart = length - minSpacesNeeded - currentBlock;

        for (let start = currentPosition; start <= maxStart; start++) {
            const zerosToPrepend = start - currentPosition;
            const newPath = currentPath
                .concat(Array(zerosToPrepend).fill(0))
                .concat(Array(currentBlock).fill(1));

            if (blockIndex < blocks.length - 1) {
                backtrack(blockIndex + 1, start + currentBlock + 1, newPath.concat([0]));
            } else {
                backtrack(blockIndex + 1, start + currentBlock, newPath);
            }
        }
    }

    // Initialise the recursion
    backtrack(0, 0, []);
    return permutations;
}

function getOverlaps(permutations, length) {
    const overlaps = Array(length).fill(null);
    if (permutations.length === 0) return overlaps; 

    for (let c = 0; c < length; c++) {
        let allShaded = true;
        let allEmpty = true;
        
        for (let perm of permutations) {
            if (perm[c] === 0) allShaded = false;
            if (perm[c] === 1) allEmpty = false;
            if (!allShaded && !allEmpty) break; 
        }
        
        if (allShaded) overlaps[c] = 1;
        else if (allEmpty) overlaps[c] = 0;
    }
    return overlaps;
}

function runConstraintPropagation(rowPerms, colPerms) {
    let grid = Array(currentRows).fill(null).map(() => Array(currentCols).fill(null));
    let changed = true;

    while (changed) {
        changed = false;

        for (let i = 0; i < currentRows; i++) {
            if (rowPerms[i].length === 0) return null; 
            
            let overlaps = getOverlaps(rowPerms[i], currentCols);
            for (let j = 0; j < currentCols; j++) {
                if (overlaps[j] !== null && grid[i][j] === null) {
                    grid[i][j] = overlaps[j];
                    changed = true;
                    colPerms[j] = colPerms[j].filter(perm => perm[i] === overlaps[j]);
                    if (colPerms[j].length === 0) return null; 
                }
            }
        }

        for (let j = 0; j < currentCols; j++) {
            if (colPerms[j].length === 0) return null; 
            
            let overlaps = getOverlaps(colPerms[j], currentRows);
            for (let i = 0; i < currentRows; i++) {
                if (overlaps[i] !== null && grid[i][j] === null) {
                    grid[i][j] = overlaps[i];
                    changed = true;
                    rowPerms[i] = rowPerms[i].filter(perm => perm[j] === overlaps[i]);
                    if (rowPerms[i].length === 0) return null; 
                }
            }
        }
    }
    return grid;
}

function solveDFS(rowPerms, colPerms) {
    // 1. Check Kill-Switches
    if (solverAborted) return; // Stop branching if we already aborted
    
    // If it takes more than 1.5 seconds, it's a mathematical nightmare. Kill it.
    if (Date.now() - solverStartTime > 1500) {
        solverAborted = true;
        return;
    }
    
    if (solutionsCount >= 2) return;

    // 2. Run deduction
    const grid = runConstraintPropagation(rowPerms, colPerms);
    if (grid === null) return;

    // 3. Check for completion
    let isComplete = true;
    for (let i = 0; i < currentRows; i++) {
        for (let j = 0; j < currentCols; j++) {
            if (grid[i][j] === null) {
                isComplete = false;
                break;
            }
        }
        if (!isComplete) break;
    }

    if (isComplete) {
        solutionsCount++;
        if (solutionsCount === 1) {
            firstSolutionGrid = grid; 
        }
        return;
    }

    // 4. Branching (Guessing)
    let minCount = Infinity;
    let bestLine = null; 

    for (let i = 0; i < currentRows; i++) {
        if (rowPerms[i].length > 1 && rowPerms[i].length < minCount) {
            minCount = rowPerms[i].length;
            bestLine = { type: 'row', index: i };
        }
    }
    for (let j = 0; j < currentCols; j++) {
        if (colPerms[j].length > 1 && colPerms[j].length < minCount) {
            minCount = colPerms[j].length;
            bestLine = { type: 'col', index: j };
        }
    }

    if (!bestLine) return; 

    const permsToTry = bestLine.type === 'row' ? rowPerms[bestLine.index] : colPerms[bestLine.index];
    
    for (let perm of permsToTry) {
        if (solutionsCount >= 2 || solverAborted) break; 
        
        const nextRowPerms = rowPerms.map(p => [...p]);
        const nextColPerms = colPerms.map(p => [...p]);
        
        if (bestLine.type === 'row') {
            nextRowPerms[bestLine.index] = [perm];
        } else {
            nextColPerms[bestLine.index] = [perm];
        }
        
        solveDFS(nextRowPerms, nextColPerms);
    }
}

// --- TIMER & GAME STATE CONTROLS ---
function startPlayerGame() {
    // Hide start screen, show puzzle
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('nonogram-wrapper').classList.remove('hidden');
    document.getElementById('player-buttons').classList.remove('hidden');
    document.getElementById('timer-display').classList.remove('hidden');
    
    // Reset Timer
    timeElapsed = 0;
    isPaused = false;
    document.getElementById('timer-display').innerText = "00:00";
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('pause-btn').innerText = "Pause";
    
    clearInterval(timerInterval);
    timerStartTime = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    timeElapsed = Math.floor((Date.now() - timerStartTime) / 1000);
    let m = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
    let s = (timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').innerText = `${m}:${s}`;
    
    // <-- NEW: Auto-save time every 5 seconds
    if (timeElapsed % 5 === 0) persistCurrentGame(); 
}

function togglePause() {
    const pauseBtn = document.getElementById('pause-btn');
    const wrapper = document.getElementById('nonogram-wrapper');
    const pauseScreen = document.getElementById('pause-screen');
    
    if (isPaused) {
        // Resume
        isPaused = false;
        pauseBtn.innerText = "Pause";
        
        // Hide image, bring back the grid
        pauseScreen.classList.add('hidden');
        wrapper.classList.remove('hidden');
        
        timerStartTime = Date.now() - (timeElapsed * 1000);
        timerInterval = setInterval(updateTimer, 1000);
    } else {
        // Pause
        isPaused = true;
        pauseBtn.innerText = "Resume";
        
        // Hide the grid entirely, show the image
        wrapper.classList.add('hidden');
        pauseScreen.classList.remove('hidden');
        
        clearInterval(timerInterval);
    }
}

function exportPuzzleCode() {
    if (expectedSolution) {
        prompt("Copy this puzzle code:", JSON.stringify(expectedSolution));
    } else {
        alert("No puzzle loaded!");
    }
}

// --- GLOBAL EVENT LISTENERS ---
// Stops the drag action when the mouse is released anywhere on the window
window.addEventListener('mouseup', () => {
    // Add the save trigger here!
    if (isDragging && appMode === 'player') {
        persistCurrentGame();
    }
    isDragging = false;
    dragMode = null;
});