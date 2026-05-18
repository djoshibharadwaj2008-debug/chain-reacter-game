/**
 * PowerUps - Manages special power-up mechanics
 * Includes bombs, shields, freeze, and other tactical boosts
 */
class PowerUpManager {
    constructor(stateManager) {
        this.stateManager = stateManager;
        this.activePowerUps = {}; // {playerId: [powerUpData]}
        this.powerUpSpawns = [];
        this.powerUpTypes = {
            'bomb': {
                name: 'Bomb',
                description: 'Explodes in a 2-cell radius, clearing all cells',
                icon: '💣',
                cooldown: 5
            },
            'shield': {
                name: 'Shield',
                description: 'Protects one cell from explosions for 2 turns',
                icon: '🛡️',
                cooldown: 3
            },
            'freeze': {
                name: 'Freeze',
                description: 'Freezes opponent cells, preventing expansion for 1 turn',
                icon: '❄️',
                cooldown: 4
            },
            'duplicate': {
                name: 'Duplicate',
                description: 'Doubles pieces in one cell',
                icon: '📦',
                cooldown: 3
            },
            'steal': {
                name: 'Steal',
                description: 'Convert opponent cells within 2 cells to your color',
                icon: '🎯',
                cooldown: 5
            }
        };
    }

    /**
     * Spawn a random power-up at a location
     */
    spawnPowerUp(row, col, powerUpType = null) {
        if (!this.stateManager.isValidCell(row, col)) {
            return false;
        }

        const types = Object.keys(this.powerUpTypes);
        const type = powerUpType || types[Math.floor(Math.random() * types.length)];

        this.powerUpSpawns.push({
            row,
            col,
            type,
            active: true,
            turnSpawned: this.stateManager.turnCount
        });

        return true;
    }

    /**
     * Collect power-up when player moves to its cell
     */
    collectPowerUp(playerId, row, col) {
        const index = this.powerUpSpawns.findIndex(p => 
            p.row === row && p.col === col && p.active
        );

        if (index >= 0) {
            const powerUp = this.powerUpSpawns[index];
            powerUp.active = false;

            // Add to player's power-ups
            this.stateManager.addPowerUp(playerId, powerUp.type);
            return powerUp.type;
        }

        return null;
    }

    /**
     * Use bomb power-up
     * Explodes in a 2-cell radius, clearing all cells
     */
    useBomb(playerId, centerRow, centerCol) {
        if (!this.stateManager.usePowerUp(playerId, 'bomb')) {
            return { success: false, message: 'Bomb not available' };
        }

        const affectedCells = [];
        const grid = this.stateManager.getGridState();

        // 2-cell radius blast
        for (let i = Math.max(0, centerRow - 2); i <= Math.min(this.stateManager.rows - 1, centerRow + 2); i++) {
            for (let j = Math.max(0, centerCol - 2); j <= Math.min(this.stateManager.cols - 1, centerCol + 2); j++) {
                const cell = grid[i][j];
                const distance = Math.abs(i - centerRow) + Math.abs(j - centerCol);

                if (distance <= 2) {
                    // Score opponent pieces
                    if (cell.player && cell.player !== playerId) {
                        this.stateManager.updatePlayerScore(playerId, cell.count);
                    }

                    // Clear cell
                    cell.count = 0;
                    cell.player = null;
                    affectedCells.push({ row: i, col: j });
                }
            }
        }

        return {
            success: true,
            affectedCells,
            message: `💣 Bomb detonated! Cleared ${affectedCells.length} cells`
        };
    }

    /**
     * Use shield power-up
     * Protects one cell from explosions for 2 turns
     */
    useShield(playerId, targetRow, targetCol) {
        if (!this.stateManager.usePowerUp(playerId, 'shield')) {
            return { success: false, message: 'Shield not available' };
        }

        const grid = this.stateManager.getGridState();
        const cell = grid[targetRow][targetCol];

        // Mark cell as shielded
        cell.shielded = true;
        cell.shieldedBy = playerId;
        cell.shieldTurns = 2;

        return {
            success: true,
            protectedCell: { row: targetRow, col: targetCol },
            message: `🛡️ Shield activated on cell (${targetRow}, ${targetCol})`
        };
    }

    /**
     * Use freeze power-up
     * Freezes opponent cells for 1 turn
     */
    useFreeze(playerId) {
        if (!this.stateManager.usePowerUp(playerId, 'freeze')) {
            return { success: false, message: 'Freeze not available' };
        }

        const opponentId = playerId === 1 ? 2 : 1;
        const grid = this.stateManager.getGridState();
        let frozenCount = 0;

        // Freeze all opponent cells
        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                if (grid[i][j].player === opponentId) {
                    grid[i][j].frozen = true;
                    grid[i][j].frozenTurns = 1;
                    frozenCount++;
                }
            }
        }

        return {
            success: true,
            frozenCells: frozenCount,
            message: `❄️ Froze ${frozenCount} opponent cells for 1 turn`
        };
    }

    /**
     * Use duplicate power-up
     * Doubles pieces in one cell
     */
    useDuplicate(playerId, targetRow, targetCol) {
        if (!this.stateManager.usePowerUp(playerId, 'duplicate')) {
            return { success: false, message: 'Duplicate not available' };
        }

        const grid = this.stateManager.getGridState();
        const cell = grid[targetRow][targetCol];

        if (cell.player !== playerId) {
            return { success: false, message: 'Can only duplicate your own cells' };
        }

        const originalCount = cell.count;
        cell.count = Math.min(cell.count * 2, cell.capacity);

        return {
            success: true,
            cell: { row: targetRow, col: targetCol },
            originalCount,
            newCount: cell.count,
            message: `📦 Duplicated cell pieces from ${originalCount} to ${cell.count}`
        };
    }

    /**
     * Use steal power-up
     * Convert opponent cells within 2 cells
     */
    useSteal(playerId, centerRow, centerCol) {
        if (!this.stateManager.usePowerUp(playerId, 'steal')) {
            return { success: false, message: 'Steal not available' };
        }

        const grid = this.stateManager.getGridState();
        let stolenCells = 0;

        // Steal cells within 2-cell radius
        for (let i = Math.max(0, centerRow - 2); i <= Math.min(this.stateManager.rows - 1, centerRow + 2); i++) {
            for (let j = Math.max(0, centerCol - 2); j <= Math.min(this.stateManager.cols - 1, centerCol + 2); j++) {
                const cell = grid[i][j];
                const distance = Math.abs(i - centerRow) + Math.abs(j - centerCol);

                if (distance <= 2 && cell.player && cell.player !== playerId && cell.count > 0) {
                    // Score captured pieces
                    this.stateManager.updatePlayerScore(playerId, cell.count);

                    // Convert to player's color
                    cell.player = playerId;
                    stolenCells++;
                }
            }
        }

        return {
            success: true,
            stolenCells,
            message: `🎯 Stole ${stolenCells} opponent cells`
        };
    }

    /**
     * Update power-ups each turn
     * Decrement cooldowns and remove expired effects
     */
    updatePowerUps() {
        const grid = this.stateManager.getGridState();

        // Update shield durations
        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                const cell = grid[i][j];

                if (cell.shielded && cell.shieldTurns > 0) {
                    cell.shieldTurns--;
                    if (cell.shieldTurns === 0) {
                        cell.shielded = false;
                        cell.shieldedBy = null;
                    }
                }

                if (cell.frozen && cell.frozenTurns > 0) {
                    cell.frozenTurns--;
                    if (cell.frozenTurns === 0) {
                        cell.frozen = false;
                    }
                }
            }
        }

        // Remove inactive spawns
        this.powerUpSpawns = this.powerUpSpawns.filter(p => p.active);

        // Randomly spawn new power-ups
        if (Math.random() < 0.1) { // 10% chance each turn
            const emptyCell = this.getRandomEmptyCell();
            if (emptyCell) {
                this.spawnPowerUp(emptyCell.row, emptyCell.col);
            }
        }
    }

    /**
     * Get a random empty cell
     */
    getRandomEmptyCell() {
        const grid = this.stateManager.getGridState();
        const emptyCells = [];

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                if (grid[i][j].count === 0) {
                    emptyCells.push({ row: i, col: j });
                }
            }
        }

        if (emptyCells.length > 0) {
            return emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }

        return null;
    }

    /**
     * Get power-ups visible on board
     */
    getPowerUpSpawns() {
        return this.powerUpSpawns.filter(p => p.active);
    }

    /**
     * Get player's active power-ups
     */
    getPlayerPowerUps(playerId) {
        return this.stateManager.getActivePowerUps(playerId);
    }

    /**
     * Get power-up info
     */
    getPowerUpInfo(powerUpType) {
        return this.powerUpTypes[powerUpType];
    }

    /**
     * Check if cell is shielded
     */
    isShielded(row, col) {
        const grid = this.stateManager.getGridState();
        const cell = grid[row][col];
        return cell.shielded === true;
    }

    /**
     * Check if cell is frozen
     */
    isFrozen(row, col) {
        const grid = this.stateManager.getGridState();
        const cell = grid[row][col];
        return cell.frozen === true;
    }
}
