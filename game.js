// Game State
const gameState = {
    currentPosition: 0,
    targetPosition: 3,
    romanNumeral: '',
    moveHistory: [],
    charges: { I: 3, V: 1, X: 3 },
    lastStone: null,
    coins: 0,
    stars: 0,
    discoveredRules: [],
    audioEnabled: true,
    diceRolled: false,
    isCelebrating: false
};

const MAX_TARGET = 30;
const TOTAL_RULES = 14;
const INITIAL_CHARGES = { I: 3, V: 1, X: 3 };

// Rules that can be discovered
const rules = [
    // Roman Numeral Rules
    { id: 'roman_values', title: 'Roman Numeral Values', text: 'I = 1, V = 5, X = 10', category: 'roman' },
    { id: 'repeat_I', title: 'I Repetition', text: 'I can repeat up to 3 times. Example: III = 3', category: 'roman' },
    { id: 'repeat_X', title: 'X Repetition', text: 'X can repeat up to 3 times. Example: XXX = 30', category: 'roman' },
    { id: 'no_repeat_V', title: 'V Never Repeats', text: 'V cannot be repeated. V is already worth five, so Romans never repeated V. That is why this game gives V only one magical charge.', category: 'roman' },
    { id: 'addition', title: 'Addition Rule', text: 'Small after big means ADD. Example: VI = 5 + 1 = 6, XI = 10 + 1 = 11', category: 'roman' },
    { id: 'subtraction', title: 'Subtraction Rule', text: 'Small before big means SUBTRACT. Example: IV = 5 - 1 = 4, IX = 10 - 1 = 9', category: 'roman' },
    { id: 'one_subtract', title: 'One Subtraction', text: 'Only ONE smaller numeral may be placed before a larger numeral. IIX is invalid.', category: 'roman' },
    { id: 'examples', title: 'Examples', text: 'III = 3, IV = 4, VI = 6, IX = 9, XI = 11, XIV = 14, XIX = 19, XVIII = 18', category: 'roman' },
    // Game Rules
    { id: 'movement', title: 'Movement Stones', text: 'I jumps 1 step. V jumps 5 steps. X jumps 10 steps.', category: 'game' },
    { id: 'charges', title: 'Charges', text: 'I has 3 charges. V has 1 charge because it never repeats. X has 3 charges. Reset restores all charges.', category: 'game' },
    { id: 'forward_jump', title: 'Forward Jump', text: 'When a smaller symbol comes after a bigger one, choosing Forward adds its value.', category: 'game' },
    { id: 'backward_jump', title: 'Backward Jump', text: 'When a smaller symbol comes before a bigger one, choosing Backward subtracts its value.', category: 'game' },
    { id: 'reset_rule', title: 'Reset', text: 'Reset returns the explorer to the start and restores all charges.', category: 'game' },
    { id: 'dice', title: 'Roll Dice', text: 'Roll Dice generates a new target between 1 and 30.', category: 'game' }
];

// DOM Elements
const road = document.getElementById('road');
const explorer = document.getElementById('explorer');
const landingDust = document.getElementById('landingDust');
const castle = document.getElementById('castle');
const goalNumber = document.getElementById('goalNumber');
const currentPositionDisplay = document.getElementById('currentPosition');
const coinsDisplay = document.getElementById('coins');
const starsDisplay = document.getElementById('stars');
const rulesDiscoveredDisplay = document.getElementById('rulesDiscovered');
const totalChargesDisplay = document.getElementById('totalCharges');
const romanBuilder = document.getElementById('romanBuilder');
const stoneI = document.getElementById('stoneI');
const stoneV = document.getElementById('stoneV');
const stoneX = document.getElementById('stoneX');
const chargesI = document.getElementById('chargesI');
const chargesV = document.getElementById('chargesV');
const chargesX = document.getElementById('chargesX');
const resetBtn = document.getElementById('resetBtn');
const discoveryPopup = document.getElementById('discoveryPopup');
const discoveryText = document.getElementById('discoveryText');
const validationPopup = document.getElementById('validationPopup');
const validationMessage = document.getElementById('validationMessage');
const validationClose = document.getElementById('validationClose');
const victoryOverlay = document.getElementById('victoryOverlay');
const victoryEffects = document.getElementById('victoryEffects');
const victoryRoman = document.getElementById('victoryRoman');
const victoryNumber = document.getElementById('victoryNumber');
const victoryContinue = document.getElementById('victoryContinue');
const rulebookBtn = document.getElementById('rulebookBtn');
const rulebookModal = document.getElementById('rulebookModal');
const rulebookPages = document.getElementById('rulebookPages');
const rulebookClose = document.getElementById('rulebookClose');
const rollDiceBtn = document.getElementById('rollDiceBtn');
const choicePopup = document.getElementById('choicePopup');
const choiceForward = document.getElementById('choiceForward');
const choiceBackward = document.getElementById('choiceBackward');
const audioToggle = document.getElementById('audioToggle');

// Initialize Game
function initGame() {
    loadProgress();
    generateRoad();
    updateUI();
    setupEventListeners();
    generateTrees();
    generateFlowers();
    generateRocks();
    animate();
}

// Generate Infinite Road
function generateRoad() {
    road.innerHTML = '';

    const startNumber = 0;
    const endNumber = Math.max(100, gameState.targetPosition + 20);

    for (let i = startNumber; i <= endNumber; i++) {
        const numberDiv = document.createElement('div');

        numberDiv.className = "road-number";
        numberDiv.textContent = i;
        numberDiv.dataset.number = i;

        road.appendChild(numberDiv);
    }

    updateRoadPosition();
}

// Update Road Position (Camera Follow)
function updateRoadPosition() {
    const numbers = road.querySelectorAll('.road-number');
    const centerIndex = 5.5;//eep explorer near center
    
    numbers.forEach((num, index) => {
        const numValue = parseInt(num.dataset.number);
        if (numValue === gameState.currentPosition) {
            const offset = (index - centerIndex) * 100;
            road.style.transform = `translateX(${-offset}px)`;
        }
    });
    
    // Update castle position
    const castleOffset = (gameState.targetPosition - gameState.currentPosition) * 100;
    castle.style.left = `calc(50% + ${castleOffset}px)`;

    const startMarker = document.getElementById('startMarker');
    if (startMarker) {
        const startOffset = -gameState.currentPosition * 100;
        startMarker.style.left = `calc(50% + ${startOffset}px)`;
    }
    
    // Extend road if needed
    const lastNumber = parseInt(numbers[numbers.length - 1].dataset.number);
    if (gameState.targetPosition > lastNumber - 5) {
        generateRoad();
    }
}

// Roman Numeral Validation Functions
function buildProposedNumeral(symbol, direction) {
    if (direction === -1) {
        const lastSymbol = gameState.romanNumeral.slice(-1);
        return `${gameState.romanNumeral.slice(0, -1)}I${lastSymbol}`;
    }

    return gameState.romanNumeral + symbol;
}

function romanToNumber(numeral) {
    const values = { I: 1, V: 5, X: 10 };
    let total = 0;

    for (let i = 0; i < numeral.length; i++) {
        const current = values[numeral[i]] || 0;
        const next = values[numeral[i + 1]] || 0;
        total += current < next ? -current : current;
    }

    return total;
}

function numberToRoman(number) {
    if (number < 1 || number > MAX_TARGET) return '';

    const tens = Math.floor(number / 10);
    const ones = number % 10;
    const onesMap = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

    return 'X'.repeat(tens) + onesMap[ones];
}

function getInvalidRomanMessage(proposedNumeral, value, canonicalNumeral) {
    if (value < 1 || value > MAX_TARGET) {
        return 'This game only goes up to XXX, which is 30.';
    }

    if (proposedNumeral.includes('VV')) {
        return 'V cannot repeat.';
    }

    if (proposedNumeral.match(/I{2,}[VX]/)) {
        return 'Only one smaller numeral may appear before a larger numeral.';
    }

    if (proposedNumeral.match(/I[^VX]/)) {
        return 'I can only subtract from V or X.';
    }

    if (canonicalNumeral) {
        return `${value} is written as ${canonicalNumeral}, not ${proposedNumeral}. Roman numerals must use the shortest correct form.`;
    }

    return 'This is not a valid Roman numeral.';
}

function validateMove(symbol, direction) {
    const proposedNumeral = buildProposedNumeral(symbol, direction);
    const value = romanToNumber(proposedNumeral);
    const canonicalNumeral = numberToRoman(value);

    if (direction === -1) {
        const lastSymbol = gameState.romanNumeral.slice(-1);
        if (lastSymbol !== 'V' && lastSymbol !== 'X') {
            return { valid: false, message: 'Subtraction can only happen immediately after placing V or X.' };
        }
    }

    if (proposedNumeral !== canonicalNumeral) {
        return {
            valid: false,
            message: getInvalidRomanMessage(proposedNumeral, value, canonicalNumeral)
        };
    }

    return { valid: true, proposedNumeral };
}

function showValidation(message) {
    validationMessage.textContent = message;
    validationPopup.style.display = 'block';
    playSound('king');
}

function setGameplayDisabled(disabled) {
    stoneI.disabled = disabled || gameState.charges.I <= 0;
    stoneV.disabled = disabled || gameState.charges.V <= 0;
    stoneX.disabled = disabled || gameState.charges.X <= 0;
    resetBtn.disabled = disabled;
    rulebookBtn.disabled = disabled;
    rollDiceBtn.disabled = disabled || gameState.diceRolled;
}

// Movement Stones
function handleStoneClick(stone) {
    if (gameState.isCelebrating) return;

    const value = parseInt(stone.dataset.value);
    const symbol = stone.id.replace('stone', '');
    
    // Check charges
    if (gameState.charges[symbol] <= 0) {
        if (symbol === 'V') {
            showValidation('V can never repeat in Roman numerals. You may use V only once in this challenge.');
            return;
        }

        showDiscovery(`The ${symbol} stone has no power left!`);
        return;
    }
    
    // If I is pressed after a larger symbol (V or X), show choice popup
    if (symbol === 'I' && (gameState.lastStone === 'V' || gameState.lastStone === 'X')) {
        choicePopup.style.display = 'block';
        return;
    }
    
    // Validate the move
    const validation = validateMove(symbol, 1);
    if (!validation.valid) {
        showValidation(validation.message);
        return;
    }
    
    // Perform normal move
    performMove(symbol, value, 1); // direction: 1 = forward
}

// Perform Move
function performMove(symbol, value, direction) {
    // Consume charge
    gameState.charges[symbol]--;
    
    // Calculate movement
    const movement = value * direction;
    const previousPosition = gameState.currentPosition;
    gameState.currentPosition += movement;
    
    // Add to history
    gameState.moveHistory.push({ symbol, value, direction, previousPosition });
    gameState.lastStone = symbol;
    
    explorer.style.setProperty('--jump-distance', `${value * 100}px`);

    // Update Roman numeral
    updateRomanNumeral(direction);
    
    // Trigger jump animation
    triggerJumpAnimation(direction);
    
    // Check for discoveries
    checkDiscoveries();
    
    // Update UI
    updateUI();
    updateRoadPosition();
    
    // Play sound
    playSound('move');
    
    // Check goal
    checkGoal();
}

// Update Roman Numeral
function updateRomanNumeral(direction = 1) {
    if (direction === -1) {
        const lastSymbol = gameState.romanNumeral.slice(-1);
        gameState.romanNumeral = `${gameState.romanNumeral.slice(0, -1)}I${lastSymbol}`;
    } else {
        // Normal: append symbol
        gameState.romanNumeral = gameState.moveHistory.map(move => move.symbol).join('');
    }
    
    // Display in builder
    if (gameState.romanNumeral) {
        const animationClass = direction === -1 ? 'subtracting' : '';
        romanBuilder.innerHTML = gameState.romanNumeral.split('').map(letter => 
            `<span class="roman-letter ${animationClass}">${letter}</span>`
        ).join('');
    } else {
        romanBuilder.innerHTML = '<span class="builder-placeholder">Move to build</span>';
    }
}

// Check Discoveries
function checkDiscoveries() {
    const numeral = gameState.romanNumeral;
    
    // Discover Roman numeral values (first move)
    if (gameState.moveHistory.length > 0 && !gameState.discoveredRules.includes('roman_values')) {
        discoverRule('roman_values');
    }
    
    // Discover movement rule (first move)
    if (gameState.moveHistory.length > 0 && !gameState.discoveredRules.includes('movement')) {
        discoverRule('movement');
    }
    
    // Discover charges rule (when a charge is used)
    if (gameState.moveHistory.length > 0 && !gameState.discoveredRules.includes('charges')) {
        discoverRule('charges');
    }
    
    // Discover I repetition
    if (numeral.includes('III') && !gameState.discoveredRules.includes('repeat_I')) {
        discoverRule('repeat_I');
    }
    
    // Discover X repetition
    if (numeral.includes('XXX') && !gameState.discoveredRules.includes('repeat_X')) {
        discoverRule('repeat_X');
    }
    
    // Discover forward jump (addition)
    if ((numeral.includes('VI') || numeral.includes('VII') || numeral.includes('VIII') ||
         numeral.includes('XI') || numeral.includes('XII') || numeral.includes('XIII') ||
         numeral.includes('XV') || numeral.includes('XVI') || numeral.includes('XVII') || numeral.includes('XVIII')) &&
        !gameState.discoveredRules.includes('addition')) {
        discoverRule('addition');
        showDiscovery('Small after big means ADD');
    }
    
    // Discover backward jump (subtraction)
    if ((numeral.includes('IV') || numeral.includes('IX')) &&
        !gameState.discoveredRules.includes('subtraction')) {
        discoverRule('subtraction');
        showDiscovery('Small before big means SUBTRACT');
    }
    
    // Discover forward_jump game rule
    if ((numeral.includes('VI') || numeral.includes('XI')) &&
        !gameState.discoveredRules.includes('forward_jump')) {
        discoverRule('forward_jump');
    }
    
    // Discover backward_jump game rule
    if ((numeral.includes('IV') || numeral.includes('IX')) &&
        !gameState.discoveredRules.includes('backward_jump')) {
        discoverRule('backward_jump');
    }
    
    // Discover examples when complex numerals are formed
    if ((numeral.includes('XIV') || numeral.includes('XIX') || numeral.includes('XVIII')) &&
        !gameState.discoveredRules.includes('examples')) {
        discoverRule('examples');
    }
}

// Discover Rule
function discoverRule(ruleId) {
    if (!gameState.discoveredRules.includes(ruleId)) {
        gameState.discoveredRules.push(ruleId);
        showDiscovery('New rule discovered!');
        saveProgress();
    }
}

// Forward Choice Handler
function handleChoiceForward() {
    choicePopup.style.display = 'none';
    
    // Validate the move
    const validation = validateMove('I', 1);
    if (!validation.valid) {
        showValidation(validation.message);
        return;
    }
    
    performMove('I', 1, 1); // Forward
}

// Backward Choice Handler
function handleChoiceBackward() {
    choicePopup.style.display = 'none';
    
    // Validate the move
    const validation = validateMove('I', -1);
    if (!validation.valid) {
        showValidation(validation.message);
        return;
    }
    
    performMove('I', 1, -1); // Backward (subtraction)
}

// Roll Dice
function handleRollDice() {
    if (gameState.isCelebrating) return;
    if (gameState.diceRolled) return;
    
    // Generate random target between 1 and 30 (XXX max)
    gameState.targetPosition = Math.floor(Math.random() * MAX_TARGET) + 1;
    gameState.diceRolled = true;
    
    // Reset game state for new target
    resetGame(false); // false = don't change target
    gameState.diceRolled = true;
    discoverRule('dice');
    
    updateUI();
    updateRoadPosition();
    
    showDiscovery(`Target: ${gameState.targetPosition}`);
    playSound('success');
}

// Reset Game
function resetGame(keepTarget = true) {
    if (gameState.isCelebrating) return;

    gameState.currentPosition = 0;
    gameState.romanNumeral = '';
    gameState.moveHistory = [];
    gameState.charges = { ...INITIAL_CHARGES };
    gameState.lastStone = null;
    
    if (!keepTarget) {
        gameState.diceRolled = false;
    }
    
    updateRomanNumeral();
    updateUI();
    updateRoadPosition();
    generateRoad();
    
    // Discover reset rule
    if (!gameState.discoveredRules.includes('reset_rule')) {
        discoverRule('reset_rule');
    }
    
    playSound('undo');
}

// Check Goal
function checkGoal() {
    if (gameState.currentPosition === gameState.targetPosition) {
        // Success!
        gameState.coins += 10;
        gameState.stars += 1;

        playSound('success');
        startVictoryCelebration();
        
        saveProgress();
    }
}

function startVictoryCelebration() {
    gameState.isCelebrating = true;
    setGameplayDisabled(true);

    victoryRoman.textContent = gameState.romanNumeral;
    victoryNumber.textContent = `= ${gameState.targetPosition}`;
    victoryEffects.innerHTML = '';
    victoryContinue.disabled = true;
    victoryContinue.textContent = 'Celebrating...';
    victoryOverlay.style.display = 'flex';

    document.body.classList.add('celebrating');
    castle.classList.add('reached');
    explorer.classList.add('happy');
    createCelebrationEffects();

    setTimeout(() => {
        victoryContinue.disabled = false;
        victoryContinue.textContent = 'Continue';
    }, 3200);
}

function createCelebrationEffects() {
    const effectTypes = [
        { className: 'celebration-confetti', symbols: ['■', '●', '▲'], count: 80 },
        { className: 'celebration-sparkle', symbols: ['✨'], count: 35 },
        { className: 'celebration-star', symbols: ['⭐'], count: 26 },
        { className: 'celebration-coin', symbols: ['🪙'], count: 32 }
    ];

    effectTypes.forEach(type => {
        for (let i = 0; i < type.count; i++) {
            const item = document.createElement('div');
            item.className = `celebration-piece ${type.className}`;
            item.textContent = type.symbols[Math.floor(Math.random() * type.symbols.length)];
            item.style.left = `${Math.random() * 100}%`;
            item.style.animationDelay = `${Math.random() * 1.2}s`;
            item.style.animationDuration = `${2.6 + Math.random() * 1.5}s`;
            item.style.setProperty('--drift', `${Math.random() * 240 - 120}px`);
            victoryEffects.appendChild(item);
        }
    });
}

function finishVictoryCelebration() {
    if (victoryContinue.disabled) return;

    victoryOverlay.style.display = 'none';
    victoryEffects.innerHTML = '';
    document.body.classList.remove('celebrating');
    castle.classList.remove('reached');
    explorer.classList.remove('happy');

    gameState.isCelebrating = false;
    gameState.targetPosition = Math.floor(Math.random() * MAX_TARGET) + 1;
    gameState.diceRolled = true;
    resetGame(false);
    gameState.diceRolled = true;
    updateUI();
    updateRoadPosition();
}

// Trigger Jump Animation
function triggerJumpAnimation(direction = 1) {
    explorer.classList.remove('jumping', 'jumping-backward', 'walking');
    explorer.classList.add('walking');

    if (direction === -1) {
        explorer.classList.add('jumping-backward');
    } else {
        explorer.classList.add('jumping');
    }

    setTimeout(() => {
        explorer.classList.remove('jumping', 'jumping-backward', 'walking');
        if (landingDust) {
            landingDust.classList.remove('puff');
            void landingDust.offsetWidth;
            landingDust.classList.add('puff');
        }
    }, 600);
}


// Update UI
function updateUI() {
    // Update goal
    goalNumber.textContent = gameState.targetPosition;
    
    // Update current position
    if (currentPositionDisplay) {
        currentPositionDisplay.textContent = gameState.currentPosition;
    }
    
    // Update stats
    coinsDisplay.textContent = gameState.coins;
    starsDisplay.textContent = gameState.stars;
    rulesDiscoveredDisplay.textContent = `${gameState.discoveredRules.length}/${TOTAL_RULES}`;
    
    // Calculate and update total charges
    const totalCharges = gameState.charges.I + gameState.charges.V + gameState.charges.X;
    if (totalChargesDisplay) {
        totalChargesDisplay.textContent = totalCharges;
    }
    
    // Update charges display
    chargesI.textContent = '\u2B50'.repeat(gameState.charges.I) + '\u2606'.repeat(INITIAL_CHARGES.I - gameState.charges.I);
    chargesV.textContent = gameState.charges.V > 0 ? '\u2B50' : '0 charges';
    chargesX.textContent = '\u2B50'.repeat(gameState.charges.X) + '\u2606'.repeat(INITIAL_CHARGES.X - gameState.charges.X);
    
    // Update stone states
    setGameplayDisabled(gameState.isCelebrating);
}


// Show Discovery
function showDiscovery(text) {
    discoveryText.textContent = text;
    discoveryPopup.style.display = 'block';
    
    setTimeout(() => {
        discoveryPopup.style.display = 'none';
    }, 2000);
    
    playSound('discovery');
}

// Rule Book
function openRulebook() {
    rulebookModal.style.display = 'flex';
    
    if (gameState.discoveredRules.length === 0) {
        rulebookPages.innerHTML = '<div class="rulebook-empty">Discover rules to unlock pages!</div>';
        return;
    }
    
    // Group rules by category
    const romanRules = gameState.discoveredRules
        .map(ruleId => rules.find(r => r.id === ruleId))
        .filter(rule => rule && rule.category === 'roman');
    
    const gameRules = gameState.discoveredRules
        .map(ruleId => rules.find(r => r.id === ruleId))
        .filter(rule => rule && rule.category === 'game');
    
    let html = '';
    
    // Roman Numeral Rules section
    if (romanRules.length > 0) {
        html += '<div class="rule-section"><h3>Roman Numeral Rules</h3>';
        html += romanRules.map(rule => `
            <div class="rule-page roman-rule">
                <div class="rule-icon">\uD83D\uDCD6</div>
                <div class="rule-content">
                    <h4>${rule.title}</h4>
                    <p>${rule.text}</p>
                </div>
            </div>
        `).join('');
        html += '</div>';
    }
    
    // Game Rules section
    if (gameRules.length > 0) {
        html += '<div class="rule-section"><h3>Game Rules</h3>';
        html += gameRules.map(rule => `
            <div class="rule-page game-rule">
                <div class="rule-icon">\u26A1</div>
                <div class="rule-content">
                    <h4>${rule.title}</h4>
                    <p>${rule.text}</p>
                </div>
            </div>
        `).join('');
        html += '</div>';
    }
    
    rulebookPages.innerHTML = html;
}


// Background Elements
function generateTrees() {
    const treesContainer = document.getElementById('trees');
    for (let i = 0; i < 8; i++) {
        const tree = document.createElement('div');
        tree.className = 'tree';
        tree.textContent = '\uD83C\uDF33';
        tree.style.left = `${Math.random() * 100}%`;
        treesContainer.appendChild(tree);
    }
}

function generateFlowers() {
    const treesContainer = document.getElementById('trees');
    for (let i = 0; i < 12; i++) {
        const flower = document.createElement('div');
        flower.className = 'flower';
        const flowers = ['\uD83C\uDF38', '\uD83C\uDF3A', '\uD83C\uDF3B', '\uD83C\uDF37', '\uD83C\uDF3C'];
        flower.textContent = flowers[Math.floor(Math.random() * flowers.length)];
        flower.style.left = `${Math.random() * 100}%`;
        flower.style.animationDelay = `${Math.random() * 3}s`;
        treesContainer.appendChild(flower);
    }
}

function generateRocks() {
    const treesContainer = document.getElementById('trees');
    for (let i = 0; i < 6; i++) {
        const rock = document.createElement('div');
        rock.className = 'rock';
        const rocks = ['\uD83E\uDEA8', '\uD83E\uDEA8'];
        rock.textContent = rocks[Math.floor(Math.random() * rocks.length)];
        rock.style.left = `${Math.random() * 100}%`;
        treesContainer.appendChild(rock);
    }
}

// Sound Effects
function playSound(type) {
    if (!gameState.audioEnabled) return;
    
    // Using Web Audio API for simple sounds
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch(type) {
        case 'move':
            oscillator.frequency.value = 400;
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
        case 'backstep':
            oscillator.frequency.value = 300;
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.15);
            break;
        case 'success':
            oscillator.frequency.value = 523;
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
        case 'king':
            oscillator.frequency.value = 200;
            oscillator.type = 'square';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;
        case 'discovery':
            oscillator.frequency.value = 600;
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.25);
            break;
        case 'undo':
            oscillator.frequency.value = 350;
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
    }
}

// Save/Load Progress
function saveProgress() {
    const saveData = {
        coins: gameState.coins,
        stars: gameState.stars,
        discoveredRules: gameState.discoveredRules
    };
    localStorage.setItem('romanQuestProgress', JSON.stringify(saveData));
}

function loadProgress() {
    const savedData = localStorage.getItem('romanQuestProgress');
    if (savedData) {
        const data = JSON.parse(savedData);
        const validRuleIds = rules.map(rule => rule.id);
        gameState.coins = data.coins || 0;
        gameState.stars = data.stars || 0;
        gameState.discoveredRules = [...new Set(data.discoveredRules || [])].filter(ruleId => validRuleIds.includes(ruleId));
    }
}

// Animation Loop
function animate() {
    requestAnimationFrame(animate);
    // Additional animations can be added here
}

// Event Listeners
function setupEventListeners() {
    // Stone clicks
    stoneI.addEventListener('click', () => handleStoneClick(stoneI));
    stoneV.addEventListener('click', () => handleStoneClick(stoneV));
    stoneX.addEventListener('click', () => handleStoneClick(stoneX));
    
    // Action buttons
    resetBtn.addEventListener('click', () => resetGame(true));
    
    // Choice popup
    choiceForward.addEventListener('click', handleChoiceForward);
    choiceBackward.addEventListener('click', handleChoiceBackward);
    
    // Validation popup
    validationClose.addEventListener('click', () => {
        validationPopup.style.display = 'none';
    });

    victoryContinue.addEventListener('click', finishVictoryCelebration);
    
    // Rule book
    rulebookBtn.addEventListener('click', openRulebook);
    rulebookClose.addEventListener('click', () => {
        rulebookModal.style.display = 'none';
    });
    rulebookModal.addEventListener('click', (e) => {
        if (e.target === rulebookModal) {
            rulebookModal.style.display = 'none';
        }
    });
    
    // Roll dice
    rollDiceBtn.addEventListener('click', handleRollDice);
    
    // Audio toggle
    audioToggle.addEventListener('click', () => {
        gameState.audioEnabled = !gameState.audioEnabled;
        audioToggle.textContent = gameState.audioEnabled ? '\uD83D\uDD0A' : '\uD83D\uDD07';
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === '1' && !stoneI.disabled) handleStoneClick(stoneI);
        if (e.key === '2' && !stoneV.disabled) handleStoneClick(stoneV);
        if (e.key === '3' && !stoneX.disabled) handleStoneClick(stoneX);
        if (e.key === 'r' || e.key === 'R') resetGame(true);
        if (e.key === 'd' || e.key === 'D') handleRollDice();
    });
}

// Start Game
document.addEventListener('DOMContentLoaded', initGame);

