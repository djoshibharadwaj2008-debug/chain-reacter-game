/**
 * StateManager - Manages the entire game state
 * Handles grid state, player states, scores, and timers
 */
class StateManager {
    constructor(rows = 6, cols = 12, numPlayers = 2) {
        this.rows = rows;
        this.cols = cols;
        this.numPlayers = Math.max(2, Math.min(4, numPlayers)); // 2-4 players
        this.grid = [];
        
        // Initialize players dynamically
        this.players = [];
        const colors = ['Red', 'Teal', 'Purple', 'Orange'];
        for (let i = 1; i <= this.numPlayers; i++) {
            this.players.push({
                id: i,
                name: `Player ${i}`,
                color: colors[i - 1],
                score: 0,
                pieces: 0,
                powerUps: [],
                eliminated: false
            });
        }
        
        this.currentPlayer = 1;
        this.gameState = 'not_started'; // not_started, playing, paused, ended
        this.moves = [];
        this.turnCount = 0;
        
        // Timers
        this.gameTimer = 300; // 5 minutes in seconds
        this.turnTimer = 30;  // 30 seconds per turn
        this.totalGameTime = 300;
        
        // Portals (for hacker mode)
        this.portals = [];
        
        this.initializeGrid();
    }

    /**
     * Initialize empty grid
     */
    initializeGrid() {
        this.grid = [];
        for (let i = 0; i < this.rows; i++) {
            const row = [];
            for (let j = 0; j < this.cols; j++) {
                row.push({
                    player: null,      // Player ID (1, 2) or null
                    count: 0,          // Number of pieces in cell
                    capacity: this.calculateCapacity(i, j),
                    row: i,
                    col: j
                });
            }
            this.grid.push(row);
        }
    }

    /**
     * Calculate capacity based on number of neighbors
     * Corner cells: 2, Edge cells: 3, Inner cells: 4
     */
    calculateCapacity(row, col) {
        const neighbors = this.getNeighbors(row, col).length;
        return neighbors + 1; // Capacity is neighbors + 1
    }

    /**
     * Get orthogonal neighbors of a cell
     */
    getNeighbors(row, col) {
        const neighbors = [];
        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        for (const [dx, dy] of directions) {
            const newRow = row + dx;
            const newCol = col + dy;
            if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols) {
                neighbors.push({ row: newRow, col: newCol });
            }
        }
        return neighbors;
    }

    /**
     * Place pieces on a cell
     * First move: place (capacity - 1) pieces
     * Subsequent moves: increase count by 1
     */
    placeOnCell(row, col, isFirstMove = false) {
        const cell = this.grid[row][col];

        // Validation
        if (!this.isValidPlacement(row, col, isFirstMove)) {
            return { success: false, message: 'Invalid placement' };
        }

        const previousPlayer = cell.player;
        const previousCount = cell.count;

        if (isFirstMove) {
            // First move: place capacity - 1 pieces
            cell.player = this.currentPlayer;
            cell.count = cell.capacity - 1;
        } else {
            // Subsequent moves: add 1 piece
            cell.player = this.currentPlayer;
            cell.count += 1;
        }

        // Record move
        this.recordMove(row, col, previousPlayer, previousCount);

        return { success: true, cellUpdated: true };
    }

    /**
     * Check if placement is valid
     */
    isValidPlacement(row, col, isFirstMove) {
        const cell = this.grid[row][col];

        if (isFirstMove) {
            // First move must be on empty cell
            return cell.count === 0;
        } else {
            // Subsequent moves must be on cell with current player's piece
            return cell.player === this.currentPlayer && cell.count > 0;
        }
    }

    /**
     * Trigger explosion on a cell
     */
    explodeCell(row, col) {
        const cell = this.grid[row][col];
        
        if (cell.count < cell.capacity) {
            return { explosions: [] };
        }

        const explosions = [];
        const explodedCells = [];

        // Create a queue for chain reactions
        const queue = [{ row, col }];

        while (queue.length > 0) {
            const current = queue.shift();
            const currentCell = this.grid[current.row][current.col];

            if (currentCell.count >= currentCell.capacity) {
                // Record explosion
                explosions.push({
                    row: current.row,
                    col: current.col,
                    player: currentCell.player,
                    count: currentCell.count
                });

                // Get neighbors
                const neighbors = this.getNeighbors(current.row, current.col);

                // Distribute to neighbors
                for (const neighbor of neighbors) {
                    const neighborCell = this.grid[neighbor.row][neighbor.col];
                    
                    // Capture neighbor cell
                    if (neighborCell.count > 0 && neighborCell.player !== currentCell.player) {
                        const score = neighborCell.count;
                        this.players[currentCell.player - 1].score += score;
                    }

                    // Add piece to neighbor
                    neighborCell.player = currentCell.player;
                    neighborCell.count += 1;

                    // Check if neighbor should explode
                    if (neighborCell.count >= neighborCell.capacity) {
                        queue.push(neighbor);
                    }
                }

                // Empty the cell
                currentCell.count = 0;
                currentCell.player = null;

                explodedCells.push({ row: current.row, col: current.col });
            }
        }

        return { explosions, explodedCells };
    }

    /**
     * Record a move in history
     */
    recordMove(row, col, previousPlayer, previousCount) {
        this.moves.push({
            turn: this.turnCount,
            player: this.currentPlayer,
            row,
            col,
            previousPlayer,
            previousCount,
            timestamp: new Date()
        });
    }

    /**
     * End current turn and switch player
     */
    endTurn() {
        this.turnTimer = 30; // Reset turn timer
    }

    /**
     * Check win condition
     * Win if only one player has pieces on board
     */
    checkWinCondition() {
        const players = new Set();
        
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.grid[i][j].count > 0) {
                    players.add(this.grid[i][j].player);
                }
            }
        }

        if (players.size === 1) {
            const winner = Array.from(players)[0];
            return { hasWinner: true, winner };
        }

        return { hasWinner: false };
    }

    /**
     * Get grid state
     */
    getGridState() {
        return this.grid;
    }

    /**
     * Get cell state
     */
    getCell(row, col) {
        return this.grid[row][col];
    }

    /**
     * Get player state
     */
    getPlayer(playerId) {
        return this.players[playerId - 1];
    }

    /**
     * Get current player
     */
    getCurrentPlayer() {
        return this.players[this.currentPlayer - 1];
    }

    /**
     * Update player score
     */
    updatePlayerScore(playerId, points) {
        this.players[playerId - 1].score += points;
    }

    /**
     * Get game state
     */
    getGameState() {
        return {
            grid: this.grid,
            players: this.players,
            currentPlayer: this.currentPlayer,
            gameState: this.gameState,
            gameTimer: this.gameTimer,
            turnTimer: this.turnTimer,
            turnCount: this.turnCount,
            moves: this.moves
        };
    }

    /**
     * Reset game
     */
    reset() {
        this.initializeGrid();
        this.currentPlayer = 1;
        this.gameState = 'not_started';
        this.moves = [];
        this.turnCount = 0;
        this.gameTimer = this.totalGameTime;
        this.turnTimer = 30;
        
        // Reset players
        const colors = ['Red', 'Teal', 'Purple', 'Orange'];
        this.players = [];
        for (let i = 1; i <= this.numPlayers; i++) {
            this.players.push({
                id: i,
                name: `Player ${i}`,
                color: colors[i - 1],
                score: 0,
                pieces: 0,
                powerUps: [],
                eliminated: false
            });
        }
        
        this.portals = [];
    }

    /**
     * Decrement timers
     */
    decrementTimers() {
        if (this.gameState === 'playing') {
            this.gameTimer = Math.max(0, this.gameTimer - 1);
            this.turnTimer = Math.max(0, this.turnTimer - 1);

            // Auto-end turn if turn timer expires
            if (this.turnTimer === 0) {
                this.endTurn();
                this.turnTimer = 30;
            }

            // End game if game timer expires
            if (this.gameTimer === 0) {
                this.gameState = 'ended';
            }
        }
    }

    /**
     * Get move history
     */
    getMoveHistory() {
        return this.moves;
    }

    /**
     * Pause game
     */
    pause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        }
    }

    /**
     * Resume game
     */
    resume() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
        }
    }

    /**
     * Start game
     */
    start() {
        this.gameState = 'playing';
        this.turnTimer = 30;
    }

    /**
     * Calculate total pieces on board for a player
     */
    getPlayerPieces(playerId) {
        let count = 0;
        for (let i = 0; i < this.rows; i++) {
            for (let j = 0; j < this.cols; j++) {
                if (this.grid[i][j].player === playerId) {
                    count += this.grid[i][j].count;
                }
            }
        }
        return count;
    }

    /**
     * Add a portal to the board
     */
    addPortal(row, col, linkedRow, linkedCol) {
        if (this.isValidCell(row, col) && this.isValidCell(linkedRow, linkedCol)) {
            this.portals.push({
                row1: row, col1: col,
                row2: linkedRow, col2: linkedCol,
                active: true
            });
            return true;
        }
        return false;
    }

    /**
     * Check if cell is a portal
     */
    isPortal(row, col) {
        return this.portals.find(p => 
            (p.row1 === row && p.col1 === col) || 
            (p.row2 === row && p.col2 === col)
        );
    }

    /**
     * Get linked portal cell
     */
    getLinkedPortal(row, col) {
        const portal = this.isPortal(row, col);
        if (!portal) return null;

        if (portal.row1 === row && portal.col1 === col) {
            return { row: portal.row2, col: portal.col2 };
        } else {
            return { row: portal.row1, col: portal.col1 };
        }
    }

    /**
     * Validate cell coordinates
     */
    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }

    /**
     * Add power-up to a player
     */
    addPowerUp(playerId, powerUpType) {
        const player = this.getPlayer(playerId);
        if (player) {
            player.powerUps.push({
                type: powerUpType, // 'bomb', 'shield', 'freeze', etc.
                active: true,
                turnObtained: this.turnCount
            });
            return true;
        }
        return false;
    }

    /**
     * Use power-up
     */
    usePowerUp(playerId, powerUpType) {
        const player = this.getPlayer(playerId);
        if (!player) return false;

        const index = player.powerUps.findIndex(p => p.type === powerUpType && p.active);
        if (index >= 0) {
            player.powerUps[index].active = false;
            return true;
        }
        return false;
    }

    /**
     * Get active power-ups for player
     */
    getActivePowerUps(playerId) {
        const player = this.getPlayer(playerId);
        return player ? player.powerUps.filter(p => p.active) : [];
    }

    /**
     * Check if player is eliminated
     */
    isPlayerEliminated(playerId) {
        const pieces = this.getPlayerPieces(playerId);
        return pieces === 0;
    }

    /**
     * Get active players (not eliminated)
     */
    getActivePlayers() {
        return this.players.filter(p => !p.eliminated);
    }

    /**
     * Next turn with multiplayer support
     */
    nextPlayer() {
        do {
            this.currentPlayer = this.currentPlayer % this.numPlayers + 1;
        } while (this.isPlayerEliminated(this.currentPlayer) && this.getActivePlayers().length > 0);
    }
}
