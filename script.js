class VoltorbFlip {
    constructor() {
        this.board = [];
        this.revealed = [];
        this.memoState = []; // 0, 1, 2, 3, 's', or null
        this.level = 1;
        this.totalCoins = 0;
        this.earnedCoins = 0;
        this.isFlipping = true; // true = flip mode, false = memo mode
        this.gameOver = false;
        this.memoOpen = false;
        
        this.init();
    }

    init() {
        this.generateBoard();
        this.updateHints();
        this.setupEventListeners();
        this.updateUI();
    }

    generateBoard() {
        // Initialize board with zeros
        this.board = Array(5).fill(null).map(() => Array(5).fill(0));
        this.revealed = Array(5).fill(null).map(() => Array(5).fill(false));
        this.memoState = Array(5).fill(null).map(() => Array(5).fill(null));

        // Calculate target hints based on level
        const levelConfig = this.getLevelConfig();
        
        // Generate a valid board
        let attempts = 0;
        let validBoard = false;
        
        while (!validBoard && attempts < 1000) {
            // Reset board
            this.board = Array(5).fill(null).map(() => Array(5).fill(0));
            
            // Place numbers and voltorbs
            const totalCells = 25;
            const voltorbCount = levelConfig.voltorbCount;
            const numberCells = totalCells - voltorbCount;
            
            // Create array of cell positions
            const positions = [];
            for (let i = 0; i < 5; i++) {
                for (let j = 0; j < 5; j++) {
                    positions.push([i, j]);
                }
            }
            
            // Shuffle positions
            this.shuffleArray(positions);
            
            // Place voltorbs
            for (let i = 0; i < voltorbCount; i++) {
                const [row, col] = positions[i];
                this.board[row][col] = 'V';
            }
            
            // Place numbers
            const numberValues = [];
            for (let i = 0; i < numberCells; i++) {
                // Distribute 1s, 2s, and 3s
                if (i < numberCells * 0.5) {
                    numberValues.push(1);
                } else if (i < numberCells * 0.8) {
                    numberValues.push(2);
                } else {
                    numberValues.push(3);
                }
            }
            this.shuffleArray(numberValues);
            
            for (let i = 0; i < numberCells; i++) {
                const [row, col] = positions[voltorbCount + i];
                this.board[row][col] = numberValues[i];
            }
            
            // Check if board is valid (has at least one number in each row/column)
            validBoard = this.isBoardValid();
            attempts++;
        }
    }

    isBoardValid() {
        // Check that each row and column has at least one number (not all voltorbs)
        for (let i = 0; i < 5; i++) {
            let rowHasNumber = false;
            let colHasNumber = false;
            
            for (let j = 0; j < 5; j++) {
                if (typeof this.board[i][j] === 'number') {
                    rowHasNumber = true;
                }
                if (typeof this.board[j][i] === 'number') {
                    colHasNumber = true;
                }
            }
            
            if (!rowHasNumber || !colHasNumber) {
                return false;
            }
        }
        return true;
    }

    getLevelConfig() {
        // Level configuration: voltorb count increases with level
        const configs = {
            1: { voltorbCount: 5 },
            2: { voltorbCount: 6 },
            3: { voltorbCount: 7 },
            4: { voltorbCount: 8 },
            5: { voltorbCount: 9 },
        };
        
        return configs[Math.min(this.level, 5)] || configs[5];
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    updateNumberImage(element, number) {
        // For single digit numbers, just update the image
        if (number < 10) {
            element.src = `assets/number/bold_${number}.png`;
            element.style.display = 'block';
        } else {
            // For multi-digit numbers, we need to create multiple digit images
            const container = element.parentElement;
            const existingDigits = container.querySelectorAll('.hint-number-digit');
            
            // Remove old multi-digit images if they exist
            existingDigits.forEach(digit => digit.remove());
            
            // Create new digit images
            const digits = number.toString().split('');
            digits.forEach((digit, index) => {
                const digitImg = document.createElement('img');
                digitImg.className = 'hint-number-digit';
                digitImg.src = `assets/number/bold_${digit}.png`;
                digitImg.alt = digit;
                digitImg.style.width = '16px';
                digitImg.style.height = 'auto';
                digitImg.style.display = 'block';
                container.insertBefore(digitImg, element);
            });
            
            // Hide the original single digit element
            element.style.display = 'none';
        }
    }

    updateHints() {
        // Update row hints
        for (let i = 0; i < 5; i++) {
            let sum = 0;
            let voltorbCount = 0;
            
            for (let j = 0; j < 5; j++) {
                const value = this.board[i][j];
                if (value === 'V') {
                    voltorbCount++;
                } else if (typeof value === 'number') {
                    sum += value;
                }
            }
            
            const sumContainer = document.querySelector(`#row-sum-${i}`).parentElement;
            const voltorbContainer = document.querySelector(`#row-voltorb-${i}`).parentElement;
            this.updateHintNumber(sumContainer, `row-sum-${i}`, sum);
            this.updateHintNumber(voltorbContainer, `row-voltorb-${i}`, voltorbCount);
        }
        
        // Update column hints
        for (let j = 0; j < 5; j++) {
            let sum = 0;
            let voltorbCount = 0;
            
            for (let i = 0; i < 5; i++) {
                const value = this.board[i][j];
                if (value === 'V') {
                    voltorbCount++;
                } else if (typeof value === 'number') {
                    sum += value;
                }
            }
            
            const sumContainer = document.querySelector(`#col-sum-${j}`).parentElement;
            const voltorbContainer = document.querySelector(`#col-voltorb-${j}`).parentElement;
            this.updateHintNumber(sumContainer, `col-sum-${j}`, sum);
            this.updateHintNumber(voltorbContainer, `col-voltorb-${j}`, voltorbCount);
        }
    }

    updateHintNumber(container, elementId, number) {
        // Remove all existing multi-digit images
        const existingDigits = container.querySelectorAll('.hint-number-digit');
        existingDigits.forEach(digit => digit.remove());
        
        // Get the main number element
        const mainElement = document.getElementById(elementId);
        if (!mainElement) return;
        
        // For single digit, use the main element
        if (number < 10) {
            mainElement.src = `assets/number/bold_${number}.png`;
            mainElement.style.display = 'block';
            mainElement.alt = number.toString();
        } else {
            // For multi-digit, create multiple images
            const digits = number.toString().split('');
            digits.forEach((digit) => {
                const digitImg = document.createElement('img');
                digitImg.className = 'hint-number-digit';
                digitImg.src = `assets/number/bold_${digit}.png`;
                digitImg.alt = digit;
                digitImg.style.width = '16px';
                digitImg.style.height = 'auto';
                digitImg.style.display = 'inline-block';
                container.insertBefore(digitImg, mainElement);
            });
            mainElement.style.display = 'none';
        }
    }

    setupEventListeners() {
        // Card click handlers
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (this.gameOver) return;
                
                const row = parseInt(card.dataset.row);
                const col = parseInt(card.dataset.col);
                
                if (this.isFlipping) {
                    this.flipCard(row, col);
                } else {
                    this.cycleMemo(row, col);
                }
            });
        });

        // Memo button
        document.getElementById('memo-btn').addEventListener('click', () => {
            this.toggleMemoMode();
        });

        // Memo close button
        document.getElementById('memo-close-btn').addEventListener('click', () => {
            this.closeMemoOverlay();
        });

        // Quit button
        document.getElementById('quit-btn').addEventListener('click', () => {
            if (confirm('Are you sure you want to quit?')) {
                this.resetGame();
            }
        });

        // Overlay button
        document.getElementById('overlay-btn').addEventListener('click', () => {
            this.hideOverlay();
            if (this.gameOver && this.checkWin()) {
                this.nextLevel();
            } else if (this.gameOver) {
                this.resetGame();
            }
        });
    }

    toggleMemoMode() {
        this.isFlipping = !this.isFlipping;
        const memoBtn = document.getElementById('memo-btn-img');
        if (this.isFlipping) {
            memoBtn.src = 'assets/button/memo/open.png';
            document.getElementById('memo-overlay').classList.add('hidden');
            this.memoOpen = false;
        } else {
            memoBtn.src = 'assets/button/memo/open_press.png';
            document.getElementById('memo-overlay').classList.remove('hidden');
            this.memoOpen = true;
        }
    }

    closeMemoOverlay() {
        document.getElementById('memo-overlay').classList.add('hidden');
    }

    flipCard(row, col) {
        if (this.revealed[row][col]) {
            return;
        }

        // Play flip animation
        this.playFlipAnimation(row, col, () => {
            this.revealed[row][col] = true;
            const card = document.querySelector(`.card[data-row="${row}"][data-col="${col}"]`);
            
            // Remove memo state
            this.memoState[row][col] = null;
            card.classList.remove('memo-0', 'memo-1', 'memo-2', 'memo-3', 'memo-s');
            card.classList.add('flipped');

            const value = this.board[row][col];
            
            if (value === 'V') {
                // Game over - hit a Voltorb
                card.classList.add('voltorb');
                this.playExplosionAnimation(row, col, () => {
                    this.gameOver = true;
                    this.showOverlay('Game Over!', 'You hit a Voltorb!', null);
                });
            } else {
                // Reveal number
                card.classList.add(`number-${value}`);
                this.earnedCoins += value;
                this.totalCoins += value;
                this.updateUI();
                
                // Check for win condition
                if (this.checkWin()) {
                    this.gameOver = true;
                    const levelReward = this.level * 100;
                    this.totalCoins += levelReward;
                    this.earnedCoins += levelReward;
                    this.showOverlay('Level Complete!', `Bonus: ${levelReward} coins`, `assets/success_${Math.min(this.level - 1, 3)}.png`);
                }
            }
        });
    }

    playFlipAnimation(row, col, callback) {
        const card = document.querySelector(`.card[data-row="${row}"][data-col="${col}"]`);
        let frame = 0;
        const flipFrames = ['flip_0.png', 'flip_1.png'];
        
        const animate = () => {
            if (frame < flipFrames.length) {
                card.style.backgroundImage = `url('assets/tile/${flipFrames[frame]}')`;
                frame++;
                setTimeout(animate, 100);
            } else {
                // Reset background image style so CSS classes take over
                card.style.backgroundImage = '';
                if (callback) callback();
            }
        };
        animate();
    }

    playExplosionAnimation(row, col, callback) {
        const card = document.querySelector(`.card[data-row="${row}"][data-col="${col}"]`);
        let frame = 0;
        const explodeFrames = 9; // explode_0 through explode_8
        
        const animate = () => {
            if (frame < explodeFrames) {
                card.style.backgroundImage = `url('assets/tile/explode_${frame}.png')`;
                frame++;
                setTimeout(animate, 80);
            } else {
                // Keep the voltorb image after explosion
                card.style.backgroundImage = '';
                if (callback) callback();
            }
        };
        animate();
    }

    cycleMemo(row, col) {
        if (this.revealed[row][col]) {
            return;
        }

        const card = document.querySelector(`.card[data-row="${row}"][data-col="${col}"]`);
        const currentState = this.memoState[row][col];
        
        // Cycle through: null -> 0 -> 1 -> 2 -> 3 -> 's' -> null
        const states = [null, 0, 1, 2, 3, 's'];
        const currentIndex = states.indexOf(currentState);
        const nextIndex = (currentIndex + 1) % states.length;
        const nextState = states[nextIndex];
        
        this.memoState[row][col] = nextState;
        
        // Remove all memo classes
        card.classList.remove('memo-0', 'memo-1', 'memo-2', 'memo-3', 'memo-s');
        
        // Add appropriate memo class
        if (nextState !== null) {
            card.classList.add(`memo-${nextState}`);
        }
    }

    checkWin() {
        // Check if all number cards are revealed
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 5; j++) {
                const value = this.board[i][j];
                if (typeof value === 'number' && !this.revealed[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    nextLevel() {
        this.level++;
        this.earnedCoins = 0;
        this.gameOver = false;
        this.generateBoard();
        this.updateHints();
        this.updateUI();
        this.updateCardDisplay();
    }

    resetGame() {
        this.level = 1;
        this.totalCoins = 0;
        this.earnedCoins = 0;
        this.gameOver = false;
        this.isFlipping = true;
        this.memoOpen = false;
        document.getElementById('memo-btn-img').src = 'assets/button/memo/open.png';
        document.getElementById('memo-overlay').classList.add('hidden');
        this.generateBoard();
        this.updateHints();
        this.updateUI();
        this.updateCardDisplay();
    }

    updateCardDisplay() {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            const row = parseInt(card.dataset.row);
            const col = parseInt(card.dataset.col);
            
            // Reset card
            card.classList.remove('flipped', 'voltorb', 'number-1', 'number-2', 'number-3', 'memo-0', 'memo-1', 'memo-2', 'memo-3', 'memo-s');
            card.style.backgroundImage = '';
            
            // Update revealed state
            if (this.revealed[row][col]) {
                card.classList.add('flipped');
                const value = this.board[row][col];
                if (value === 'V') {
                    card.classList.add('voltorb');
                } else {
                    card.classList.add(`number-${value}`);
                }
            } else {
                // Update memo state
                const memoState = this.memoState[row][col];
                if (memoState !== null) {
                    card.classList.add(`memo-${memoState}`);
                }
            }
        });
    }

    updateNumberDigits(containerId, number, isLevel = false) {
        const container = document.getElementById(containerId);
        if (isLevel) {
            const digitImage = container.querySelector('.level-digit');
            if (digitImage) {
                digitImage.src = `assets/number/bold_${number}.png`;
                digitImage.style.display = 'block';
            }
        } else {
            // For coin numbers, always show 5 digits with leading zeros
            const digits = number.toString().padStart(5, '0').split('');
            const digitImages = container.querySelectorAll('.coin-digit');
            
            // Ensure we have exactly 5 digit images
            if (digitImages.length !== 5) {
                // Remove all existing
                digitImages.forEach(img => img.remove());
                // Create 5 new ones
                for (let i = 0; i < 5; i++) {
                    const digitImg = document.createElement('img');
                    digitImg.className = 'coin-digit';
                    digitImg.src = `assets/number/bold_0.png`;
                    digitImg.alt = '0';
                    container.appendChild(digitImg);
                }
            }
            
            // Update all digits
            const currentImages = container.querySelectorAll('.coin-digit');
            digits.forEach((digit, index) => {
                if (currentImages[index]) {
                    currentImages[index].src = `assets/number/bold_${digit}.png`;
                    currentImages[index].alt = digit;
                    currentImages[index].style.display = 'block';
                }
            });
        }
    }

    updateUI() {
        this.updateNumberDigits('level', this.level, true);
        this.updateNumberDigits('total-coins', this.totalCoins);
        this.updateNumberDigits('earned-coins', this.earnedCoins);
    }

    showOverlay(title, message, imagePath) {
        document.getElementById('overlay-title').textContent = title;
        document.getElementById('overlay-message').textContent = message;
        
        const overlayImage = document.getElementById('overlay-image');
        if (imagePath) {
            overlayImage.style.backgroundImage = `url('${imagePath}')`;
            overlayImage.style.display = 'block';
        } else {
            overlayImage.style.display = 'none';
        }
        
        document.getElementById('game-overlay').classList.remove('hidden');
    }

    hideOverlay() {
        document.getElementById('game-overlay').classList.add('hidden');
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new VoltorbFlip();
});
