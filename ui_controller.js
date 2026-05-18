/**
 * UIController - Manages all UI updates and rendering
 * Handles board rendering, player displays, and status messages
 */
class UIController {
    constructor(stateManager) {
        this.stateManager = stateManager;
        this.boardElement = document.getElementById('game-board');
        this.statusElement = document.getElementById('status-message');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.gameTimerEl = document.getElementById('game-timer');
        this.moveHistoryEl = document.getElementById('move-history');
        this.playerCardsContainer = document.getElementById('player-cards-container');
        this.playerTimerEls = {};
        this.playerScoreEls = {};

        // Generate player cards dynamically
        this.generatePlayerCards();
    }

    /**
     * Generate player cards dynamically based on number of players
     */
    generatePlayerCards() {
        this.playerCardsContainer.innerHTML = '';
        
        const numPlayers = this.stateManager.numPlayers;
        const gridCols = numPlayers === 2 ? '1fr 1fr' : numPlayers === 3 ? '1fr 1fr 1fr' : '1fr 1fr 1fr 1fr';
        this.playerCardsContainer.style.gridTemplateColumns = gridCols;

        const colors = ['#FF6B6B', '#4ECDC4', '#9B59B6', '#F39C12'];

        for (let i = 1; i <= numPlayers; i++) {
            const playerCard = document.createElement('div');
            playerCard.className = `player-card player-${i}-card`;
            playerCard.id = `player-${i}-card`;
            playerCard.style.borderColor = colors[i - 1];
            playerCard.style.background = `rgba(${this.hexToRgb(colors[i - 1])}, 0.05)`;

            playerCard.innerHTML = `
                <div class="player-name">Player ${i}</div>
                <div class="player-color-indicator" style="background: ${colors[i - 1]};"></div>
                <div class="player-stats">
                    <div class="stat">
                        <span class="stat-label">Score:</span>
                        <span class="stat-value" id="player${i}-score">0</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Timer:</span>
                        <span class="stat-value" id="player${i}-timer">30</span>s
                    </div>
                </div>
            `;

            this.playerCardsContainer.appendChild(playerCard);
            
            this.playerScoreEls[i] = document.getElementById(`player${i}-score`);
            this.playerTimerEls[i] = document.getElementById(`player${i}-timer`);
        }
    }

    /**
     * Convert hex color to RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
        }
        return '0, 0, 0';
    }

    /**
     * Render the game board
     */
    renderBoard(grid) {
        this.boardElement.innerHTML = '';

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                const cell = grid[i][j];
                const cellElement = this.createCellElement(cell, i, j);
                this.boardElement.appendChild(cellElement);
            }
        }

        // Highlight current player's cells
        this.highlightCurrentPlayerCells();
    }

    /**
     * Create a cell element
     */
    createCellElement(cell, row, col) {
        const cellDiv = document.createElement('div');
        cellDiv.className = 'cell';
        cellDiv.id = `cell-${row}-${col}`;
        cellDiv.dataset.row = row;
        cellDiv.dataset.col = col;

        // Add player class if cell has pieces
        if (cell.player) {
            cellDiv.classList.add(`player-${cell.player}`);
        }

        // Add count if greater than 0
        if (cell.count > 0) {
            const countSpan = document.createElement('span');
            countSpan.className = 'cell-count';
            countSpan.textContent = cell.count;
            cellDiv.appendChild(countSpan);

            // Add visual indicator for approaching capacity
            if (cell.count === cell.capacity - 1) {
                cellDiv.style.borderWidth = '3px';
            }
        }

        // Add tooltip showing capacity
        cellDiv.title = `Capacity: ${cell.capacity}`;

        return cellDiv;
    }

    /**
     * Highlight current player's cells
     */
    highlightCurrentPlayerCells() {
        const currentPlayerId = this.stateManager.currentPlayer;
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            if (cell.classList.contains(`player-${currentPlayerId}`)) {
                cell.style.opacity = '1';
                const rgbColor = this.getRGBColor(currentPlayerId);
                cell.style.boxShadow = `0 0 10px rgba(${rgbColor}, 0.5)`;
            } else {
                cell.style.opacity = '0.8';
            }
        });

        // Highlight player cards
        for (let i = 1; i <= this.stateManager.numPlayers; i++) {
            const card = document.getElementById(`player-${i}-card`);
            if (card) {
                if (i === currentPlayerId) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            }
        }
    }

    /**
     * Get RGB color for player
     */
    getRGBColor(playerId) {
        const colors = {
            1: '255, 107, 107',
            2: '78, 205, 196',
            3: '155, 89, 182',
            4: '243, 156, 18'
        };
        return colors[playerId] || '255, 255, 255';
    }

    /**
     * Get player color in RGB (legacy method for compatibility)
     */
    getPlayerColor(playerId) {
        const colors = {
            1: '255, 107, 107',
            2: '78, 205, 196',
            3: '155, 89, 182',
            4: '243, 156, 18'
        };
        return colors[playerId] || '255, 255, 255';
    }

    /**
     * Update player display with scores and timers
     */
    updatePlayerDisplay() {
        for (let i = 1; i <= this.stateManager.numPlayers; i++) {
            const player = this.stateManager.getPlayer(i);
            if (this.playerScoreEls[i]) {
                this.playerScoreEls[i].textContent = player.score;
            }
        }

        this.updateTimers(this.stateManager.gameTimer, this.stateManager.turnTimer);
    }

    /**
     * Update timers
     */
    updateTimers(gameTimer, turnTimer) {
        const gameMinutes = Math.floor(gameTimer / 60);
        const gameSeconds = gameTimer % 60;
        this.gameTimerEl.textContent = 
            `${String(gameMinutes).padStart(2, '0')}:${String(gameSeconds).padStart(2, '0')}`;

        const currentPlayerId = this.stateManager.currentPlayer;
        const timerText = String(Math.max(0, turnTimer)).padStart(2, '0');

        // Update all player timers
        for (let i = 1; i <= this.stateManager.numPlayers; i++) {
            if (this.playerTimerEls[i]) {
                if (i === currentPlayerId) {
                    this.playerTimerEls[i].textContent = timerText;
                    
                    // Warn if time is running out
                    if (turnTimer <= 5 && turnTimer > 0) {
                        this.playerTimerEls[i].style.color = '#FF6B6B';
                    } else {
                        this.playerTimerEls[i].style.color = '#FFD93D';
                    }
                } else {
                    this.playerTimerEls[i].textContent = '30';
                    this.playerTimerEls[i].style.color = '#FFD93D';
                }
            }
        }
    }

    /**
     * Show status message
     */
    showStatus(message, type = 'info') {
        this.statusElement.textContent = message;
        this.statusElement.className = `status-message ${type}`;
        
        // Auto-hide after 5 seconds if not error or success
        if (type !== 'error' && type !== 'success') {
            setTimeout(() => {
                this.statusElement.textContent = '';
                this.statusElement.className = 'status-message';
            }, 5000);
        }
    }

    /**
     * Add cell click effect
     */
    addCellClickEffect(row, col) {
        const cell = document.getElementById(`cell-${row}-${col}`);
        if (cell) {
            cell.classList.add('placing');
            setTimeout(() => {
                cell.classList.remove('placing');
            }, 300);
        }
    }

    /**
     * Add explosion animation
     */
    addExplosionAnimation(row, col) {
        const cell = document.getElementById(`cell-${row}-${col}`);
        if (cell) {
            cell.classList.add('exploding');
            setTimeout(() => {
                cell.classList.remove('exploding');
            }, 400);
        }
    }

    /**
     * Update pause button state
     */
    updatePauseButton() {
        if (this.stateManager.gameState === 'paused') {
            this.pauseBtn.style.display = 'none';
            this.resumeBtn.style.display = 'block';
        } else {
            this.pauseBtn.style.display = 'block';
            this.resumeBtn.style.display = 'none';
        }
    }

    /**
     * Add move to history
     */
    addMoveToHistory(move) {
        const moveItem = document.createElement('div');
        moveItem.className = `move-item player-${move.player}`;
        moveItem.textContent = `Turn ${move.turn}: Player ${move.player} → (${move.row}, ${move.col})`;
        
        this.moveHistoryEl.insertBefore(moveItem, this.moveHistoryEl.firstChild);

        // Keep only last 20 moves visible
        while (this.moveHistoryEl.children.length > 20) {
            this.moveHistoryEl.removeChild(this.moveHistoryEl.lastChild);
        }
    }

    /**
     * Show move history
     */
    showMoveHistory() {
        const container = document.getElementById('move-history-container');
        container.classList.add('show');
    }

    /**
     * Hide move history
     */
    hideMoveHistory() {
        const container = document.getElementById('move-history-container');
        container.classList.remove('show');
    }

    /**
     * Enable/disable cells based on valid moves
     */
    updateValidMoves(isFirstMove) {
        const cells = document.querySelectorAll('.cell');
        const currentPlayerId = this.stateManager.currentPlayer;

        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const cellState = this.stateManager.getCell(row, col);

            let isValid = false;
            
            if (isFirstMove) {
                isValid = cellState.count === 0;
            } else {
                isValid = cellState.player === currentPlayerId && cellState.count > 0;
            }

            if (isValid) {
                cell.style.cursor = 'pointer';
                cell.style.opacity = '1';
            } else {
                cell.style.cursor = 'not-allowed';
                cell.style.opacity = '0.5';
            }
        });
    }

    /**
     * Update power-ups display
     */
    updatePowerUpsDisplay(powerUpManager) {
        const container = document.getElementById('player-powerups-container');
        if (!container) return;

        container.innerHTML = '';

        // Display power-ups for each player
        for (let i = 1; i <= this.stateManager.numPlayers; i++) {
            const powerUps = powerUpManager.getPlayerPowerUps(i);
            
            if (powerUps.length > 0) {
                const playerDiv = document.createElement('div');
                playerDiv.className = `player-powerups player-${i}`;
                playerDiv.style.borderColor = this.getPlayerColorHex(i);

                const title = document.createElement('h4');
                title.textContent = `Player ${i}`;
                playerDiv.appendChild(title);

                const list = document.createElement('div');
                list.className = 'powerup-list';

                powerUps.forEach(pu => {
                    const info = powerUpManager.getPowerUpInfo(pu.type);
                    const item = document.createElement('div');
                    item.className = 'powerup-item';
                    item.title = info.description;
                    item.textContent = `${info.icon} ${info.name}`;
                    list.appendChild(item);
                });

                playerDiv.appendChild(list);
                container.appendChild(playerDiv);
            }
        }

        // Display board power-ups
        const boardPowerUps = powerUpManager.getPowerUpSpawns();
        const boardDisplay = document.getElementById('board-powerups');
        
        if (boardDisplay && boardPowerUps.length > 0) {
            let text = '💎 Available Power-Ups on Board: ';
            boardPowerUps.forEach((pu, idx) => {
                const info = powerUpManager.getPowerUpInfo(pu.type);
                text += `${info.icon} (${pu.row}, ${pu.col})`;
                if (idx < boardPowerUps.length - 1) text += ' | ';
            });
            boardDisplay.textContent = text;
        } else if (boardDisplay) {
            boardDisplay.textContent = 'No power-ups available on board.';
        }
    }

    /**
     * Get player color hex value
     */
    getPlayerColorHex(playerId) {
        const colors = {
            1: '#FF6B6B',
            2: '#4ECDC4',
            3: '#9B59B6',
            4: '#F39C12'
        };
        return colors[playerId] || '#FFFFFF';
    }

    /**
     * Render power-up on cell
     */
    renderPowerUpOnCell(row, col, powerUpType, powerUpManager) {
        const cell = document.getElementById(`cell-${row}-${col}`);
        if (!cell) return;

        const info = powerUpManager.getPowerUpInfo(powerUpType);
        if (!info) return;

        const powerUpBadge = document.createElement('div');
        powerUpBadge.className = 'powerup-badge';
        powerUpBadge.textContent = info.icon;
        powerUpBadge.style.position = 'absolute';
        powerUpBadge.style.top = '0';
        powerUpBadge.style.right = '0';
        powerUpBadge.style.fontSize = '1.5rem';
        powerUpBadge.style.cursor = 'pointer';
        powerUpBadge.style.animation = 'pulse 1.5s infinite';
        powerUpBadge.title = info.description;

        cell.style.position = 'relative';
        cell.appendChild(powerUpBadge);
    }

    /**
     * Show power-up notification
     */
    showPowerUpNotification(message, powerUpType) {
        const notification = document.createElement('div');
        notification.className = 'powerup-notification';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.background = 'rgba(255, 217, 61, 0.2)';
        notification.style.border = '2px solid rgba(255, 217, 61, 0.8)';
        notification.style.color = '#FFD93D';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '8px';
        notification.style.zIndex = '999';
        notification.style.animation = 'slideIn 0.3s ease-out';

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}
