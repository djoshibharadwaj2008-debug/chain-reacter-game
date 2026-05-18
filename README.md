# ⚡ Chain Reactor - Strategy Game

A turn-based strategy game where chain reactions determine victory. Master the "Explode on Cap" mechanics to outmaneuver your opponent and claim dominance over the board.

## 🎮 Game Overview

**Chain Reactor** is a 2-4 player tactical board game built with vanilla HTML, CSS, and JavaScript. Players take turns placing pieces on a 6×12 grid, strategically triggering chain reactions to capture opponent pieces and earn points.

### Core Mechanics

- **Explode on Cap**: When a cell reaches its capacity (equal to number of orthogonal neighbors + 1), it explodes
- **Chain Reactions**: Explosions distribute pieces to adjacent cells, potentially triggering more explosions
- **Capture**: Any opponent pieces caught in explosions are captured and scored
- **Turn-Based Gameplay**: Players alternate turns with individual turn timers (30 seconds each)
- **Overall Game Timer**: 5-minute game timer to maintain pacing

## 📋 Project Structure

```
chain-reactor/
├── index.html           # Main HTML file with game board and UI
├── styles.css          # Responsive styling (mobile, tablet, desktop)
├── state_manager.js    # Game state management and grid logic
├── game_engine.js      # Core game logic and orchestration
├── ui_controller.js    # UI rendering and updates
├── event_handler.js    # Event listeners and interactions
├── ai_bot.js           # AI opponent with strategy algorithms
├── power_ups.js        # Power-up system management
└── README.md           # This file
```

### File Responsibilities

**state_manager.js**
- Maintains game grid state (6×12, expandable)
- Manages player data (scores, pieces, power-ups)
- Implements "Explode on Cap" logic
- Calculates cell capacities based on neighbors
- Tracks move history
- Manages timers
- Supports 2-4 players
- Portal management system

**game_engine.js**
- Orchestrates game flow
- Handles move validation
- Processes chain reactions
- Manages win/lose conditions
- Coordinates animations
- Implements game pause/resume
- Integrates AI players
- Multiplayer support

**ui_controller.js**
- Renders the game board dynamically
- Updates player displays (scores, timers)
- Shows status messages
- Manages visual feedback
- Highlights valid moves
- Dynamic player card generation (2-4 players)
- Power-up display system

**event_handler.js**
- Handles cell clicks
- Manages button events
- Keyboard shortcuts (Space to pause, R to reset)
- Sound effects (Web Audio API)
- Touch event handling for mobile

**ai_bot.js** (Hacker Mode)
- Intelligent move evaluation
- Three difficulty levels: Easy, Medium, Hard
- Minimax algorithm with alpha-beta pruning
- Strategic board control evaluation
- Capture potential analysis
- Board state analysis tools

**power_ups.js** (Hacker Mode)
- 5 different power-up types:
  - **Bomb**: 2-cell radius explosion, clears all cells
  - **Shield**: Protects one cell from explosions
  - **Freeze**: Freezes opponent cells for 1 turn
  - **Duplicate**: Doubles pieces in one cell
  - **Steal**: Convert opponent cells within 2-cell radius
- Power-up spawning and collection
- Activation and cooldown management
- Status effect tracking

## 🚀 How to Run

### Option 1: Direct File Opening
1. Navigate to the `chain-reactor` folder
2. Right-click on `index.html`
3. Select "Open with" → Browser (Chrome, Firefox, Edge, etc.)

### Option 2: Local Server (Recommended)
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Option 3: VS Code Live Server Extension
1. Install Live Server extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## 🎯 Gameplay Instructions

### Game Mode Selection
On startup, choose your game mode:
- **2 Player PvP**: Player vs Player on the same device
- **AI Opponent**: Single-player vs Computer (Easy/Medium/Hard)
- **3-4 Player**: Multi-player free-for-all (2-4 players)

### First Move
- Player 1 starts by clicking any empty cell
- The cell will be filled with **(capacity - 1)** pieces
- For most cells (interior): 4 neighbors → capacity 5 → places 4 pieces

### Subsequent Moves
- Can only click on cells where you already have pieces
- Each click adds **+1 piece** to that cell
- Cannot click on opponent's cells

### Chain Reactions
- When a cell reaches capacity, it **explodes**
- All orthogonal neighbors receive **+1 piece**
- Opponent pieces in adjacent cells are **captured and scored**
- Adjacent cells that reach capacity also explode (chain reaction)

### Winning
- Game ends when only one player has pieces on the board
- OR when the 5-minute timer expires
- Winner: Player with most points

### Scoring
- Earn points for each opponent piece captured in an explosion
- Bonus points for complex chain reactions

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Space** | Pause/Resume Game |
| **R** | Reset Game (with confirmation) |
| **Click Cell** | Make a move |

## 🎨 UI Features

### Player Cards (Dynamic)
- 2-4 player cards based on game mode
- Real-time score display
- Turn-based highlighting (glowing border)
- Individual turn timer (30 seconds)
- Player color indicators
- Unique colors for each player (Red, Teal, Purple, Orange)

### Game Timer
- Overall game timer (5 minutes)
- Displays in MM:SS format
- Auto-ends turn if player runs out of time
- Ends game when timer expires

### Status Messages
- **Info** (blue): Game updates, turn changes
- **Success** (green): Game won/tied
- **Warning** (orange): Paused state, timeouts
- **Error** (red): Invalid moves

### Responsive Design
- **Desktop**: Full 12-column grid with large cells
- **Tablet**: 8-column grid, optimized spacing
- **Mobile**: 6-column grid, smaller font sizes
- Touch-optimized for mobile gameplay

## ✨ Implemented Features

### Normal Mode (Required) ✅
✅ 6×12 grid with dynamic capacity calculation  
✅ Turn-based 2+ player gameplay  
✅ "Explode on Cap" mechanics with chain reactions  
✅ Piece capture and scoring system  
✅ Per-player and overall game timers  
✅ Pause and Resume functionality  
✅ Reset game button  
✅ Win condition detection  
✅ Mobile-responsive UI  
✅ Sound effects (Web Audio API)  
✅ Visual animations for placements and explosions  
✅ Move history tracking  
✅ Keyboard shortcuts  

### Hacker Mode ✅
✅ AI Bot with three difficulty levels (Easy/Medium/Hard)  
✅ Minimax algorithm for optimal AI play  
✅ 3-4 player multiplayer support  
✅ Power-ups system (5 types)  
✅ Dynamic power-up spawning and collection  
✅ Power-up cooldown management  
✅ Portal system (ready for implementation)  
✅ Game mode selection screen  
✅ AI difficulty selector  
✅ Player count selector for multiplayer  

### AI Bot Intelligence
- **Easy**: Random valid moves
- **Medium**: Weighted strategic moves considering:
  - Cells close to explosion
  - Capture potential
  - Board control
  - Center board preference
- **Hard**: Minimax with 4-level lookahead:
  - Alpha-beta pruning for efficiency
  - Optimal move selection
  - Game state evaluation
  - Strategic long-term planning

### Power-Ups System
- **5 Power-Up Types**:
  1. **Bomb** 💣 - 2-cell radius explosion
  2. **Shield** 🛡️ - Cell protection
  3. **Freeze** ❄️ - Opponent cell freeze
  4. **Duplicate** 📦 - Double pieces
  5. **Steal** 🎯 - Convert opponent cells

- **Power-Up Mechanics**:
  - Random spawning on board
  - Collection via piece placement
  - Cooldown tracking
  - Visual indication on cells
  - Notification system

## 🔮 Game Rules Summary

1. **Capacity Rule**: Each cell has capacity = (number of neighbors) + 1
2. **Placement Rule**: 
   - First move: Fill with (capacity - 1) pieces on any empty cell
   - Other moves: Add +1 piece only on your own pieces
3. **Explosion Rule**: Cell explodes when count ≥ capacity
4. **Distribution Rule**: Each neighbor gets +1 piece
5. **Capture Rule**: Opponent pieces in explosions become your score
6. **Chain Rule**: Chain reactions continue until no cell exceeds capacity
7. **Win Rule**: Only your pieces remain OR timer expires
8. **Scoring**: Points = captured opponent pieces
9. **AI Rule**: Bots make optimal moves within their difficulty
10. **Power-Up Rule**: Use strategically to gain advantage

## 🤖 AI Bot Details

### Difficulty Levels

**Easy Mode**
- Random move selection from valid moves
- Fast decision making
- Unpredictable gameplay
- Good for learning the game

**Medium Mode** (Recommended)
- Strategic evaluation of:
  - Explosion proximity (bonus for near-full cells)
  - Neighbor count (preference for high-capacity cells)
  - Capture opportunity (opponent piece scoring)
  - Board control (center preference)
  - Move scoring and weighted random selection
- Balanced difficulty
- Good competitive challenge

**Hard Mode**
- Minimax algorithm implementation
- 4-level lookahead evaluation
- Alpha-beta pruning for efficiency
- Optimal play with game state understanding
- Piece count evaluation
- Premium cell control analysis
- Very challenging to beat

### Move Evaluation Metrics
- Distance to explosion (higher priority)
- Number of neighbors (board control)
- Potential captures (scoring)
- Board position (center advantage)
- Strategic position value

## 📊 Game State Structure

```javascript
{
  grid: [
    [{
      player: 1,        // 1, 2, 3, 4, or null
      count: 3,         // Number of pieces
      capacity: 4,      // Max pieces before explosion
      row: 0,
      col: 0,
      shielded: false,  // Power-up protection
      frozen: false,    // Power-up freeze status
      portal: null      // Portal link
    }, ...]
  ],
  players: [
    {
      id: 1,
      name: "Player 1",
      color: "Red",
      score: 0,
      pieces: 10,
      powerUps: [{type: "bomb", active: true}],
      eliminated: false
    },
    ...
  ],
  currentPlayer: 1,
  gameState: "playing",  // not_started, playing, paused, ended
  gameTimer: 300,        // Seconds remaining
  turnTimer: 30,         // Seconds remaining for current turn
  turnCount: 0,
  moves: [],             // Move history
  portals: []            // Portal definitions
}
```

## 🧪 Testing

To test the game:

1. **Basic Movement**: Click different cells and verify pieces are placed
2. **First Move**: Verify first move places capacity-1 pieces
3. **Explosions**: Manually trigger explosions by building up a cell
4. **Chain Reactions**: Build cells to trigger multi-cell explosions
5. **Scoring**: Verify opponent pieces are captured and scored
6. **Timers**: Verify turn timer counts down and auto-switches turns
7. **Win Conditions**: Test both win scenarios (piece elimination and timer)
8. **Mobile**: Test on different screen sizes and touch events
9. **AI Moves**: Verify AI makes logical moves at each difficulty
10. **Power-ups**: Test each power-up type and its effects
11. **Multiplayer**: Test 3-4 player games with proper turn rotation

## 🐛 Technical Details

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

### Performance Optimizations
- Efficient DOM manipulation (batch updates)
- CSS animations instead of JavaScript
- Event delegation for cell clicks
- Minimal reflows/repaints
- Lazy power-up rendering

### Accessibility
- Semantic HTML structure
- Keyboard navigation support
- High contrast color scheme
- Clear status messages
- Colorblind-friendly palette options

## 📱 Mobile Considerations

- Touch event handling for tap interactions
- Responsive grid that scales to screen size
- Larger tap targets on mobile (40px minimum)
- Optimized font sizes for readability
- No hover effects on touch devices
- Portrait and landscape support

## 🎵 Sound System

The game uses the Web Audio API to generate sound effects:
- **Place**: C5 note (523.25 Hz)
- **Explode**: E4 note (329.63 Hz)
- **Win**: E5 note (659.25 Hz)
- **Error**: D4 note (293.66 Hz)
- **Power-Up**: F5 note (698.46 Hz)

Sounds can be disabled by commenting out `playSound()` calls in `event_handler.js`.

## 🤝 Contributing

For improvements or bug reports, please document:
1. Current game state
2. Expected vs actual behavior
3. Steps to reproduce
4. Browser and OS information
5. Game mode and difficulty level (if AI)

## 📝 License

This project is created for educational purposes as part of the Delta Force mentorship program.

---

**Made with ⚡ by Delta Force**  
Built for strategy, designed for chain reactions, ready for victory.

**Version**: 2.0 (Hacker Mode Edition)  
**Last Updated**: May 18, 2026

