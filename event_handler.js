/**
 * EventHandler - Manages all event listeners and interactions
 * Handles cell clicks, button events, and keyboard inputs
 */
class EventHandler {
    constructor(gameEngine) {
        this.gameEngine = gameEngine;
        this.stateManager = gameEngine.stateManager;
        this.uiController = gameEngine.uiController;
    }

    /**
     * Setup cell click handlers
     */
    setupCellClickHandlers() {
        const board = document.getElementById('game-board');
        
        board.addEventListener('click', (e) => {
            const cell = e.target.closest('.cell');
            if (!cell) return;

            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);

            this.handleCellClick(row, col);
        });

        // Add hover effects
        board.addEventListener('mouseover', (e) => {
            const cell = e.target.closest('.cell');
            if (!cell) return;

            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const cellState = this.stateManager.getCell(row, col);
            const currentPlayerId = this.stateManager.currentPlayer;

            // Show hint for valid moves
            if (this.stateManager.gameState === 'playing') {
                const isFirstMove = this.gameEngine.firstMove[currentPlayerId - 1];
                
                let isValid = false;
                if (isFirstMove) {
                    isValid = cellState.count === 0;
                } else {
                    isValid = cellState.player === currentPlayerId && cellState.count > 0;
                }

                if (isValid) {
                    cell.style.transform = 'scale(1.05)';
                }
            }
        });

        board.addEventListener('mouseout', (e) => {
            const cell = e.target.closest('.cell');
            if (!cell) return;
            cell.style.transform = 'scale(1)';
        });
    }

    /**
     * Handle cell click
     */
    handleCellClick(row, col) {
        if (this.stateManager.gameState !== 'playing') {
            this.uiController.showStatus('Game is not running', 'warning');
            return;
        }

        // Add visual feedback
        this.uiController.addCellClickEffect(row, col);

        // Process the move
        this.gameEngine.handleCellClick(row, col);
    }

    /**
     * Setup control button handlers
     */
    setupControlButtons() {
        const pauseBtn = document.getElementById('pause-btn');
        const resumeBtn = document.getElementById('resume-btn');
        const resetBtn = document.getElementById('reset-btn');

        pauseBtn.addEventListener('click', () => {
            this.gameEngine.pauseGame();
        });

        resumeBtn.addEventListener('click', () => {
            this.gameEngine.resumeGame();
        });

        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset the game?')) {
                this.gameEngine.resetGame();
            }
        });

        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.stateManager.gameState === 'playing') {
                    this.gameEngine.pauseGame();
                } else if (this.stateManager.gameState === 'paused') {
                    this.gameEngine.resumeGame();
                }
            }

            if (e.code === 'KeyR') {
                e.preventDefault();
                if (confirm('Are you sure you want to reset the game?')) {
                    this.gameEngine.resetGame();
                }
            }
        });
    }

    /**
     * Play sound effect
     * This is a placeholder for sound effects
     */
    playSound(soundType) {
        // In a full implementation, you would load and play actual audio files
        // For now, we'll use the Web Audio API to create simple tones
        
        if (!window.audioContext) {
            window.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        const ctx = window.audioContext;
        const now = ctx.currentTime;
        const gain = ctx.createGain();
        const osc = ctx.createOscillator();

        gain.connect(ctx.destination);
        osc.connect(gain);

        let frequency = 440;
        let duration = 0.1;

        switch (soundType) {
            case 'place':
                frequency = 523.25; // C5
                duration = 0.1;
                break;
            case 'explode':
                frequency = 329.63; // E4
                duration = 0.15;
                break;
            case 'win':
                frequency = 659.25; // E5
                duration = 0.3;
                break;
            case 'error':
                frequency = 293.66; // D4
                duration = 0.2;
                break;
        }

        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc.start(now);
        osc.stop(now + duration);
    }

    /**
     * Enable/disable cell interactions
     */
    setInteractionEnabled(enabled) {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.style.pointerEvents = enabled ? 'auto' : 'none';
            cell.style.opacity = enabled ? '1' : '0.5';
        });
    }

    /**
     * Show tooltip
     */
    showTooltip(message, x, y) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = message;
        tooltip.style.position = 'fixed';
        tooltip.style.left = x + 'px';
        tooltip.style.top = y + 'px';
        tooltip.style.background = 'rgba(0, 0, 0, 0.8)';
        tooltip.style.color = '#FFD93D';
        tooltip.style.padding = '8px 12px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.fontSize = '0.85rem';
        tooltip.style.zIndex = '1000';
        tooltip.style.pointerEvents = 'none';

        document.body.appendChild(tooltip);

        setTimeout(() => {
            tooltip.remove();
        }, 2000);
    }

    /**
     * Handle touch events for mobile
     */
    setupTouchHandlers() {
        const board = document.getElementById('game-board');

        board.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            const cell = element.closest('.cell');
            
            if (cell) {
                const row = parseInt(cell.dataset.row);
                const col = parseInt(cell.dataset.col);
                this.handleCellClick(row, col);
            }
        });

        // Prevent double-tap zoom on mobile
        board.addEventListener('touchend', (e) => {
            e.preventDefault();
        });
    }
}
