/**
 * GameStateManager.ts
 * Game state management: playing, paused, game over, victory
 * Context Window 9: Game Loop & Menus
 */

export enum GameState {
  MENU = "MENU",
  PLAYING = "PLAYING",
  PAUSED = "PAUSED",
  GAME_OVER = "GAME_OVER",
  VICTORY = "VICTORY",
}

export class GameStateManager {
  private state: GameState = GameState.MENU;
  private isPaused = false;

  // Callbacks for state changes
  public onStateChange: ((newState: GameState, oldState: GameState) => void) | null = null;
  public onPause: (() => void) | null = null;
  public onResume: (() => void) | null = null;

  constructor() {
    this.setupPauseInput();
  }

  private setupPauseInput(): void {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.togglePause();
      }
    });
  }

  /**
   * Toggle pause state (only when playing)
   */
  togglePause(): void {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
      this.isPaused = true;
      if (this.onPause) this.onPause();
    } else if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
      this.isPaused = false;
      if (this.onResume) this.onResume();
    }
  }

  /**
   * Set game state with callback notification
   */
  setState(newState: GameState): void {
    if (newState === this.state) return;

    const oldState = this.state;
    this.state = newState;

    // Update pause flag
    this.isPaused = newState === GameState.PAUSED;

    console.log(`Game state: ${oldState} -> ${newState}`);

    if (this.onStateChange) {
      this.onStateChange(newState, oldState);
    }
  }

  /**
   * Start the game from menu
   */
  startGame(): void {
    this.setState(GameState.PLAYING);
    this.isPaused = false;
  }

  /**
   * Pause the game
   */
  pause(): void {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
      this.isPaused = true;
      if (this.onPause) this.onPause();
    }
  }

  /**
   * Resume from pause
   */
  resume(): void {
    if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
      this.isPaused = false;
      if (this.onResume) this.onResume();
    }
  }

  /**
   * Trigger game over state
   */
  gameOver(): void {
    this.setState(GameState.GAME_OVER);
  }

  /**
   * Trigger victory state
   */
  victory(): void {
    this.setState(GameState.VICTORY);
  }

  /**
   * Return to main menu
   */
  returnToMenu(): void {
    this.setState(GameState.MENU);
    this.isPaused = false;
  }

  // Getters
  getState(): GameState {
    return this.state;
  }

  isPlaying(): boolean {
    return this.state === GameState.PLAYING;
  }

  isPausedState(): boolean {
    return this.isPaused;
  }

  isGameOver(): boolean {
    return this.state === GameState.GAME_OVER;
  }

  isVictory(): boolean {
    return this.state === GameState.VICTORY;
  }

  isInMenu(): boolean {
    return this.state === GameState.MENU;
  }

  /**
   * Check if game should update (not paused or in menu)
   */
  shouldUpdate(): boolean {
    return this.state === GameState.PLAYING;
  }
}
