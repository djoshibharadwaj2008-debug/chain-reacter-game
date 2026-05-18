/**
 * GameEngine - Main game logic and orchestration
 * Handles game flow, move validation, and chain reactions
 */
class ChainReactor {
    constructor(numPlayers = 2, aiConfig = null) {
        this.stateManager = new StateManager(6, 12, numPlayers);
        this.uiController = null;
        this.aiPlayers = {}; // Store AI instances
        this.aiConfig = aiConfig || {}; // {player2: 'medium', player3: 'hard', etc.}
        this.powerUpManager = null; // Will be initialized after state manager
        this.firstMoveByPlayer = {};
        
        // Initialize first move tracking for all players
        for (let i = 1; i <= numPlayers; i++) {
            this.firstMoveByPlayer[i] = true;
        }
        
        this.isProcessing = false;
        this.animationQueue = [];
        this.portalMode = false; // Enable/disable portal mechanics

        // Initialize AI players if configured
        this.initializeAIPlayers();
    }

    /**
     * Initialize AI players
     */
    initializeAIPlayers() {
        for (const [playerId, difficulty] of Object.entries(this.aiConfig)) {
            this.aiPlayers[playerId] = new AIBot(parseInt(playerId), difficulty);
        }
    }

    /**
     * Initialize the game
     */
    initialize() {
        this.uiController = new UIController(this.stateManager);
        this.powerUpManager = new PowerUpManager(this.stateManager);
        this.setupEventHandlers();
        
        // Setup portals if enabled
        if (this.portalMode) {
            this.setupPortals();
        }
        
        this.renderBoard();
        this.startGame();
        const currentPlayer = this.stateManager.currentPlayer;
        this.showStatus(`Game started! Player ${currentPlayer}, make your first move.`, 'info');
        
        // Check if current player is AI
        this.checkAndMakeAIMove();
    }

    /**
     * Setup portal locations on the board
     */
    setupPortals() {
        // Create portal pairs at random locations
        const numPortals = Math.floor(this.stateManager.cols / 4);
        for (let i = 0; i < numPortals; i++) {
            const row1 = Math.floor(Math.random() * this.stateManager.rows);
            const col1 = Math.floor(Math.random() * this.stateManager.cols);
            const row2 = Math.floor(Math.random() * this.stateManager.rows);
            const col2 = Math.floor(Math.random() * this.stateManager.cols);
            
            if ((row1 !== row2 || col1 !== col2) && 
                this.stateManager.getCell(row1, col1).count === 0 &&
                this.stateManager.getCell(row2, col2).count === 0) {
                this.stateManager.addPortal(row1, col1, row2, col2);
            }
        }
    }

    /**
     * Start the game
     */
    startGame() {
        this.stateManager.start();
        this.startTimers();
        this.uiController.updatePlayerDisplay();
    }

    /**
     * Setup event handlers
     */
    setupEventHandlers() {
        const eventHandler = new EventHandler(this);
        eventHandler.setupCellClickHandlers();
        eventHandler.setupControlButtons();
    }

    /**
     * Handle cell click
     */
    handleCellClick(row, col) {
        if (this.isProcessing) return;
        if (this.stateManager.gameState !== 'playing') return;

        const isFirstMove = this.firstMoveByPlayer[this.stateManager.currentPlayer];
        
        // Attempt placement
        const result = this.stateManager.placeOnCell(row, col, isFirstMove);

        if (!result.success) {
            this.showStatus('Invalid move! ' + result.message, 'error');
            return;
        }

        // Mark first move as done
        if (isFirstMove) {
            this.firstMoveByPlayer[this.stateManager.currentPlayer] = false;
        }

        // Trigger animations
        this.addAnimation({ type: 'place', row, col });

        // Check for explosions
        this.processExplosion(row, col);
    }

    /**
     * Process explosion chain reactions
     */
    processExplosion(row, col) {
        this.isProcessing = true;

        const cell = this.stateManager.getCell(row, col);
        
        if (cell.count >= cell.capacity) {
            const explosionData = this.stateManager.explodeCell(row, col);
            
            // Add explosion animations
            explosionData.explosions.forEach(explosion => {
                this.addAnimation({
                    type: 'explode',
                    row: explosion.row,
                    col: explosion.col
                });
            });

            // Process animation queue
            this.processAnimationQueue(() => {
                // Render updated board
                this.renderBoard();

                // Check for chain reactions
                let moreExplosions = false;
                explosionData.explosions.forEach(explosion => {
                    const neighbors = this.stateManager.getNeighbors(explosion.row, explosion.col);
                    neighbors.forEach(neighbor => {
                        const neighborCell = this.stateManager.getCell(neighbor.row, neighbor.col);
                        if (neighborCell.count >= neighborCell.capacity) {
                            moreExplosions = true;
                        }
                    });
                });

                if (moreExplosions) {
                    // Chain reaction continues
                    let changedCells = true;
                    while (changedCells) {
                        changedCells = false;
                        for (let i = 0; i < this.stateManager.rows; i++) {
                            for (let j = 0; j < this.stateManager.cols; j++) {
                                const cell = this.stateManager.getCell(i, j);
                                if (cell.count >= cell.capacity) {
                                    const data = this.stateManager.explodeCell(i, j);
                                    if (data.explosions.length > 0) {
                                        changedCells = true;
                                        data.explosions.forEach(explosion => {
                                            this.addAnimation({
                                                type: 'explode',
                                                row: explosion.row,
                                                col: explosion.col
                                            });
                                        });
                                    }
                                }
                            }
                        }
                        if (changedCells) {
                            this.processAnimationQueue(() => {
                                this.renderBoard();
                            });
                        }
                    }
                }

                // Check win condition
                const winCheck = this.stateManager.checkWinCondition();
                if (winCheck.hasWinner || this.stateManager.gameState === 'ended') {
                    this.endGame(winCheck.hasWinner ? winCheck.winner : null);
                } else {
                    // End turn and switch player
                    this.stateManager.endTurn();
                    this.stateManager.nextPlayer();
                    this.updateUI();
                    this.showStatus(
                        `Player ${this.stateManager.currentPlayer}'s turn`,
                        'info'
                    );
                    
                    // Check if next player is AI
                    setTimeout(() => this.checkAndMakeAIMove(), 1000);
                }

                this.isProcessing = false;
            });
        } else {
            // No explosion, just end turn
            this.processAnimationQueue(() => {
                this.renderBoard();
                this.stateManager.endTurn();
                this.stateManager.nextPlayer();
                this.updateUI();
                this.showStatus(
                    `Player ${this.stateManager.currentPlayer}'s turn`,
                    'info'
                );
                
                // Check if next player is AI
                setTimeout(() => this.checkAndMakeAIMove(), 1000);
                
                this.isProcessing = false;
            });
        }
    }

    /**
     * Check if current player is AI and make move
     */
    checkAndMakeAIMove() {
        const currentPlayer = this.stateManager.currentPlayer;
        if (this.aiPlayers[currentPlayer] && this.stateManager.gameState === 'playing') {
            this.makeAIMove();
        }
    }

    /**
     * Make AI move
     */
    makeAIMove() {
        this.isProcessing = true;
        const currentPlayer = this.stateManager.currentPlayer;
        const aiBot = this.aiPlayers[currentPlayer];
        const isFirstMove = this.firstMoveByPlayer[currentPlayer];

        setTimeout(() => {
            const bestMove = aiBot.getBestMove(this.stateManager, isFirstMove);
            
            if (bestMove) {
                this.handleCellClick(bestMove.row, bestMove.col);
            } else {
                // No valid moves, skip turn
                this.stateManager.nextPlayer();
                this.updateUI();
                this.showStatus(
                    `Player ${currentPlayer} has no valid moves. Player ${this.stateManager.currentPlayer}'s turn`,
                    'warning'
                );
                this.isProcessing = false;
                setTimeout(() => this.checkAndMakeAIMove(), 1000);
            }
        }, 2000); // 2 second delay for better UX
    }

    /**
     * Add animation to queue
     */
    addAnimation(animation) {
        this.animationQueue.push(animation);
    }

    /**
     * Process animation queue
     */
    processAnimationQueue(callback) {
        if (this.animationQueue.length === 0) {
            callback();
            return;
        }

        // For simplicity, we'll process all animations at once
        // In a real implementation, you'd stagger them
        this.animationQueue = [];
        setTimeout(callback, 500);
    }

    /**
     * Render the game board
     */
    renderBoard() {
        this.uiController.renderBoard(this.stateManager.getGridState());
        this.uiController.updatePlayerDisplay();
    }

    /**
     * Update UI
     */
    updateUI() {
        this.uiController.updatePlayerDisplay();
    }

    /**
     * Show status message
     */
    showStatus(message, type = 'info') {
        this.uiController.showStatus(message, type);
    }

    /**
     * Start game timers
     */
    startTimers() {
        setInterval(() => {
            this.stateManager.decrementTimers();
            this.uiController.updateTimers(
                this.stateManager.gameTimer,
                this.stateManager.turnTimer
            );

            if (this.stateManager.gameState === 'ended') {
                this.endGame();
            }
        }, 1000);
    }

    /**
     * Pause the game
     */
    pauseGame() {
        this.stateManager.pause();
        this.showStatus('Game Paused', 'warning');
        this.uiController.updatePauseButton();
    }

    /**
     * Resume the game
     */
    resumeGame() {
        this.stateManager.resume();
        this.showStatus('Game Resumed', 'info');
        this.uiController.updatePauseButton();
    }

    /**
     * Reset the game
     */
    resetGame() {
        this.stateManager.reset();
        for (let i = 1; i <= this.stateManager.numPlayers; i++) {
            this.firstMoveByPlayer[i] = true;
        }
        this.isProcessing = false;
        this.animationQueue = [];
        this.renderBoard();
        this.startGame();
        this.showStatus(`Game Reset! Player 1, make your first move.`, 'info');
        this.checkAndMakeAIMove();
    }

    /**
     * End the game
     */
    endGame(winner = null) {
        this.stateManager.gameState = 'ended';
        
        let message = '';
        
        if (winner) {
            message = `🎉 Player ${winner} wins!`;
        } else {
            // Find player with highest score
            let maxScore = 0;
            let winners = [];
            
            for (const player of this.stateManager.players) {
                if (player.score > maxScore) {
                    maxScore = player.score;
                    winners = [player.id];
                } else if (player.score === maxScore) {
                    winners.push(player.id);
                }
            }
            
            if (winners.length === 1) {
                message = `🎉 Player ${winners[0]} wins with ${maxScore} points!`;
            } else {
                message = `🤝 It's a tie! Players ${winners.join(', ')} both have ${maxScore} points`;
            }
        }
        
        // Show final scores
        const scores = this.stateManager.players
            .map(p => `Player ${p.id}: ${p.score}`)
            .join(' | ');
        message += `\n${scores}`;
        
        this.showStatus(message, 'success');
    }

    /**
     * Get game state for debugging
     */
    getGameState() {
        return this.stateManager.getGameState();
    }

    /**
     * Log move history
     */
    logMoveHistory() {
        const history = this.stateManager.getMoveHistory();
        console.log('Move History:', history);
    }
}
