/**
 * AIBot - Intelligent AI opponent for Chain Reactor
 * Implements strategic decision-making using heuristics and look-ahead
 */
class AIBot {
    constructor(playerId, difficulty = 'medium') {
        this.playerId = playerId;
        this.difficulty = difficulty; // 'easy', 'medium', 'hard'
        this.stateManager = null;
        this.maxDepth = difficulty === 'hard' ? 4 : (difficulty === 'medium' ? 3 : 1);
        this.timeLimit = 3000; // 3 seconds to make a move
    }

    /**
     * Get the best move for the AI
     */
    getBestMove(stateManager, isFirstMove) {
        this.stateManager = stateManager;
        
        const validMoves = this.getValidMoves(isFirstMove);
        
        if (validMoves.length === 0) {
            return null;
        }

        if (this.difficulty === 'easy') {
            // Easy: Random valid move
            return validMoves[Math.floor(Math.random() * validMoves.length)];
        } else if (this.difficulty === 'medium') {
            // Medium: Weighted random with some strategy
            return this.getStrategyMove(validMoves, isFirstMove);
        } else {
            // Hard: Minimax with alpha-beta pruning
            return this.getMiniMaxMove(validMoves);
        }
    }

    /**
     * Get all valid moves for current player
     */
    getValidMoves(isFirstMove) {
        const moves = [];
        const grid = this.stateManager.getGridState();

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                const cell = grid[i][j];

                if (isFirstMove) {
                    // First move: any empty cell
                    if (cell.count === 0) {
                        moves.push({ row: i, col: j, score: 0 });
                    }
                } else {
                    // Subsequent moves: only own pieces
                    if (cell.player === this.playerId && cell.count > 0) {
                        moves.push({ row: i, col: j, score: 0 });
                    }
                }
            }
        }

        return moves;
    }

    /**
     * Strategy-based move selection for medium difficulty
     */
    getStrategyMove(validMoves, isFirstMove) {
        const scoredMoves = validMoves.map(move => ({
            ...move,
            score: this.evaluateMove(move, isFirstMove)
        }));

        // Sort by score
        scoredMoves.sort((a, b) => b.score - a.score);

        // Weighted random: higher scored moves are more likely
        const totalScore = scoredMoves.reduce((sum, m) => sum + (m.score + 10), 0);
        let random = Math.random() * totalScore;

        for (const move of scoredMoves) {
            random -= (move.score + 10);
            if (random <= 0) {
                return move;
            }
        }

        return scoredMoves[0];
    }

    /**
     * Minimax algorithm for hard difficulty
     */
    getMiniMaxMove(validMoves) {
        let bestMove = validMoves[0];
        let bestScore = -Infinity;

        for (const move of validMoves) {
            const score = this.minimax(move, 0, true, -Infinity, Infinity);
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    }

    /**
     * Minimax with alpha-beta pruning
     */
    minimax(move, depth, isMaximizing, alpha, beta) {
        if (depth >= this.maxDepth) {
            return this.evaluateGameState();
        }

        if (isMaximizing) {
            // AI's turn (maximizing)
            let maxScore = -Infinity;

            // Simulate move
            const backup = this.simulateMove(move);

            const validMoves = this.getValidMoves(false);
            for (const nextMove of validMoves) {
                const score = this.minimax(nextMove, depth + 1, false, alpha, beta);
                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);

                if (beta <= alpha) break; // Beta cutoff
            }

            // Restore state
            this.restoreState(backup);
            return maxScore;
        } else {
            // Opponent's turn (minimizing)
            let minScore = Infinity;

            const backup = this.simulateMove(move);

            // Switch to opponent
            const originalPlayer = this.stateManager.currentPlayer;
            this.stateManager.currentPlayer = originalPlayer === 1 ? 2 : 1;

            const validMoves = this.getValidMoves(false);
            for (const nextMove of validMoves) {
                const score = this.minimax(nextMove, depth + 1, true, alpha, beta);
                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);

                if (beta <= alpha) break; // Alpha cutoff
            }

            // Restore state
            this.stateManager.currentPlayer = originalPlayer;
            this.restoreState(backup);
            return minScore;
        }
    }

    /**
     * Simulate a move and return backup data
     */
    simulateMove(move) {
        const grid = this.stateManager.getGridState();
        
        // Deep copy grid state
        const backup = JSON.parse(JSON.stringify(grid));

        // Apply move
        this.stateManager.placeOnCell(move.row, move.col, false);
        
        // Process explosions
        const explosionData = this.stateManager.explodeCell(move.row, move.col);
        
        // Continue chain reactions
        let moreExplosions = true;
        while (moreExplosions) {
            moreExplosions = false;
            for (let i = 0; i < grid.length; i++) {
                for (let j = 0; j < grid[i].length; j++) {
                    const cell = this.stateManager.getCell(i, j);
                    if (cell.count >= cell.capacity) {
                        const data = this.stateManager.explodeCell(i, j);
                        if (data.explosions.length > 0) {
                            moreExplosions = true;
                        }
                    }
                }
            }
        }

        return backup;
    }

    /**
     * Restore grid state from backup
     */
    restoreState(backup) {
        const grid = this.stateManager.getGridState();
        
        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                grid[i][j] = JSON.parse(JSON.stringify(backup[i][j]));
            }
        }
    }

    /**
     * Evaluate a single move
     */
    evaluateMove(move, isFirstMove) {
        let score = 0;

        const cell = this.stateManager.getCell(move.row, move.col);

        // Prefer moves that are close to explosion
        const distanceToExplosion = cell.capacity - cell.count;
        if (distanceToExplosion <= 2) {
            score += 10; // High priority for cells about to explode
        }

        // Prefer cells with more neighbors (more explosive potential)
        const neighbors = this.stateManager.getNeighbors(move.row, move.col);
        score += neighbors.length * 2;

        // Prefer moves that capture opponent pieces
        const captureScore = this.evaluateCaptureScore(move);
        score += captureScore;

        // Avoid isolated cells
        if (neighbors.length < 2) {
            score -= 5;
        }

        // Control center of board
        const centerDistance = Math.abs(move.row - this.stateManager.rows / 2) +
                              Math.abs(move.col - this.stateManager.cols / 2);
        score += (20 - centerDistance) * 0.5;

        return score;
    }

    /**
     * Evaluate capture potential of a move
     */
    evaluateCaptureScore(move) {
        let captureScore = 0;
        const neighbors = this.stateManager.getNeighbors(move.row, move.col);

        for (const neighbor of neighbors) {
            const cell = this.stateManager.getCell(neighbor.row, neighbor.col);
            if (cell.player && cell.player !== this.playerId && cell.count > 0) {
                captureScore += cell.count * 2;
            }
        }

        return captureScore;
    }

    /**
     * Evaluate overall game state
     */
    evaluateGameState() {
        const aiPlayer = this.stateManager.getPlayer(this.playerId);
        const opponentId = this.playerId === 1 ? 2 : 1;
        const opponent = this.stateManager.getPlayer(opponentId);

        let score = aiPlayer.score - opponent.score;

        // Count pieces on board
        const aiPieces = this.countPlayerPieces(this.playerId);
        const opponentPieces = this.countPlayerPieces(opponentId);

        score += (aiPieces - opponentPieces) * 3;

        // Control premium cells (high capacity)
        const controlScore = this.evaluateBoardControl();
        score += controlScore;

        return score;
    }

    /**
     * Count pieces for a player
     */
    countPlayerPieces(playerId) {
        let count = 0;
        const grid = this.stateManager.getGridState();

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                if (grid[i][j].player === playerId) {
                    count += grid[i][j].count;
                }
            }
        }

        return count;
    }

    /**
     * Evaluate board control (high-capacity cells)
     */
    evaluateBoardControl() {
        let score = 0;
        const grid = this.stateManager.getGridState();

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                const cell = grid[i][j];
                if (cell.player === this.playerId && cell.capacity === 4) {
                    score += cell.count; // High-value cells give more points
                }
            }
        }

        return score;
    }

    /**
     * Get suggested moves for the human player (hint system)
     */
    getSuggestedMoves(stateManager, isFirstMove, count = 3) {
        this.stateManager = stateManager;
        
        const validMoves = this.getValidMoves(isFirstMove);
        
        const scoredMoves = validMoves.map(move => ({
            ...move,
            score: this.evaluateMove(move, isFirstMove)
        }));

        scoredMoves.sort((a, b) => b.score - a.score);
        
        return scoredMoves.slice(0, count);
    }

    /**
     * Get AI difficulty level description
     */
    getDifficultyDescription() {
        switch (this.difficulty) {
            case 'easy':
                return 'Easy: Makes random moves';
            case 'medium':
                return 'Medium: Plays strategically with some randomness';
            case 'hard':
                return 'Hard: Uses minimax algorithm for optimal play';
            default:
                return 'Unknown difficulty';
        }
    }

    /**
     * Set difficulty level
     */
    setDifficulty(difficulty) {
        if (['easy', 'medium', 'hard'].includes(difficulty)) {
            this.difficulty = difficulty;
            this.maxDepth = difficulty === 'hard' ? 4 : (difficulty === 'medium' ? 3 : 1);
        }
    }

    /**
     * Analyze board state (for debugging/analytics)
     */
    analyzeBoardState() {
        const grid = this.stateManager.getGridState();
        
        let analysis = {
            totalCells: grid.length * grid[0].length,
            cellsByPlayer: {},
            piecesByPlayer: {},
            cellsNearExplosion: 0,
            controlledPremiumCells: 0
        };

        for (let i = 0; i < grid.length; i++) {
            for (let j = 0; j < grid[i].length; j++) {
                const cell = grid[i][j];
                
                if (cell.player) {
                    if (!analysis.cellsByPlayer[cell.player]) {
                        analysis.cellsByPlayer[cell.player] = 0;
                        analysis.piecesByPlayer[cell.player] = 0;
                    }
                    
                    analysis.cellsByPlayer[cell.player]++;
                    analysis.piecesByPlayer[cell.player] += cell.count;

                    if (cell.count >= cell.capacity - 1) {
                        analysis.cellsNearExplosion++;
                    }

                    if (cell.capacity === 4) {
                        analysis.controlledPremiumCells++;
                    }
                }
            }
        }

        return analysis;
    }
}
