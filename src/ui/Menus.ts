/**
 * Menus.ts
 * Main menu, pause menu, game over, and victory screens
 * Context Window 9: Game Loop & Menus
 */

import { GameState, GameStateManager } from "../GameStateManager";

export class Menus {
  private gameStateManager: GameStateManager;

  // DOM elements
  private mainMenu: HTMLDivElement | null = null;
  private pauseMenu: HTMLDivElement | null = null;
  private gameOverScreen: HTMLDivElement | null = null;
  private victoryScreen: HTMLDivElement | null = null;

  // Callbacks
  public onStartGame: (() => void) | null = null;
  public onRestart: (() => void) | null = null;
  public onResume: (() => void) | null = null;
  public onMainMenu: (() => void) | null = null;

  constructor(gameStateManager: GameStateManager) {
    this.gameStateManager = gameStateManager;

    this.createMainMenu();
    this.createPauseMenu();
    this.createGameOverScreen();
    this.createVictoryScreen();

    // Listen to state changes
    this.gameStateManager.onStateChange = (newState) => {
      this.handleStateChange(newState);
    };

    // Show initial state
    this.handleStateChange(gameStateManager.getState());
  }

  private handleStateChange(state: GameState): void {
    // Hide all menus
    this.hideAll();

    // Show appropriate menu
    switch (state) {
      case GameState.MENU:
        this.showMainMenu();
        break;
      case GameState.PAUSED:
        this.showPauseMenu();
        break;
      case GameState.GAME_OVER:
        this.showGameOverScreen();
        break;
      case GameState.VICTORY:
        this.showVictoryScreen();
        break;
      case GameState.PLAYING:
        // All menus hidden
        break;
    }
  }

  private hideAll(): void {
    if (this.mainMenu) this.mainMenu.style.display = "none";
    if (this.pauseMenu) this.pauseMenu.style.display = "none";
    if (this.gameOverScreen) this.gameOverScreen.style.display = "none";
    if (this.victoryScreen) this.victoryScreen.style.display = "none";
  }

  // ===== MAIN MENU =====
  private createMainMenu(): void {
    this.mainMenu = document.createElement("div");
    this.mainMenu.id = "main-menu";
    this.mainMenu.style.cssText = this.getOverlayStyle();

    const container = this.createMenuContainer();

    // Title
    const title = document.createElement("h1");
    title.textContent = "REZONANT SHOOTER";
    title.style.cssText = `
      font-size: 48px;
      color: #ff4444;
      text-shadow: 0 0 20px rgba(255, 68, 68, 0.8);
      margin-bottom: 20px;
      letter-spacing: 4px;
    `;

    // Subtitle
    const subtitle = document.createElement("p");
    subtitle.textContent = "Eliminate all enemies to win";
    subtitle.style.cssText = `
      font-size: 18px;
      color: #aaa;
      margin-bottom: 40px;
    `;

    // Start button
    const startBtn = this.createButton("START GAME", "#44ff44");
    startBtn.addEventListener("click", () => {
      if (this.onStartGame) this.onStartGame();
    });

    // Controls info
    const controls = document.createElement("div");
    controls.style.cssText = `
      margin-top: 40px;
      font-size: 14px;
      color: #666;
      line-height: 1.8;
    `;
    controls.innerHTML = `
      <div>WASD - Move</div>
      <div>Mouse - Look</div>
      <div>Left Click - Fire</div>
      <div>R - Reload</div>
      <div>ESC - Pause</div>
    `;

    container.appendChild(title);
    container.appendChild(subtitle);
    container.appendChild(startBtn);
    container.appendChild(controls);
    this.mainMenu.appendChild(container);
    document.body.appendChild(this.mainMenu);
  }

  private showMainMenu(): void {
    if (this.mainMenu) this.mainMenu.style.display = "flex";
  }

  // ===== PAUSE MENU =====
  private createPauseMenu(): void {
    this.pauseMenu = document.createElement("div");
    this.pauseMenu.id = "pause-menu";
    this.pauseMenu.style.cssText = this.getOverlayStyle();

    const container = this.createMenuContainer();

    // Title
    const title = document.createElement("h1");
    title.textContent = "PAUSED";
    title.style.cssText = `
      font-size: 48px;
      color: #ffcc00;
      text-shadow: 0 0 20px rgba(255, 204, 0, 0.8);
      margin-bottom: 40px;
    `;

    // Resume button
    const resumeBtn = this.createButton("RESUME", "#44ff44");
    resumeBtn.addEventListener("click", () => {
      if (this.onResume) this.onResume();
    });

    // Restart button
    const restartBtn = this.createButton("RESTART", "#ffcc00");
    restartBtn.addEventListener("click", () => {
      if (this.onRestart) this.onRestart();
    });

    // Main menu button
    const menuBtn = this.createButton("MAIN MENU", "#ff4444");
    menuBtn.addEventListener("click", () => {
      if (this.onMainMenu) this.onMainMenu();
    });

    container.appendChild(title);
    container.appendChild(resumeBtn);
    container.appendChild(restartBtn);
    container.appendChild(menuBtn);
    this.pauseMenu.appendChild(container);
    document.body.appendChild(this.pauseMenu);
  }

  private showPauseMenu(): void {
    if (this.pauseMenu) this.pauseMenu.style.display = "flex";
  }

  // ===== GAME OVER SCREEN =====
  private createGameOverScreen(): void {
    this.gameOverScreen = document.createElement("div");
    this.gameOverScreen.id = "game-over-screen";
    this.gameOverScreen.style.cssText = this.getOverlayStyle();

    const container = this.createMenuContainer();

    // Title
    const title = document.createElement("h1");
    title.textContent = "GAME OVER";
    title.style.cssText = `
      font-size: 64px;
      color: #ff0000;
      text-shadow: 0 0 30px rgba(255, 0, 0, 0.8);
      margin-bottom: 20px;
    `;

    // Subtitle
    const subtitle = document.createElement("p");
    subtitle.textContent = "You have been eliminated";
    subtitle.style.cssText = `
      font-size: 20px;
      color: #ff6666;
      margin-bottom: 40px;
    `;

    // Restart button
    const restartBtn = this.createButton("TRY AGAIN", "#ffcc00");
    restartBtn.addEventListener("click", () => {
      if (this.onRestart) this.onRestart();
    });

    // Main menu button
    const menuBtn = this.createButton("MAIN MENU", "#888");
    menuBtn.addEventListener("click", () => {
      if (this.onMainMenu) this.onMainMenu();
    });

    container.appendChild(title);
    container.appendChild(subtitle);
    container.appendChild(restartBtn);
    container.appendChild(menuBtn);
    this.gameOverScreen.appendChild(container);
    document.body.appendChild(this.gameOverScreen);
  }

  private showGameOverScreen(): void {
    if (this.gameOverScreen) this.gameOverScreen.style.display = "flex";
  }

  // ===== VICTORY SCREEN =====
  private createVictoryScreen(): void {
    this.victoryScreen = document.createElement("div");
    this.victoryScreen.id = "victory-screen";
    this.victoryScreen.style.cssText = this.getOverlayStyle();

    const container = this.createMenuContainer();

    // Title
    const title = document.createElement("h1");
    title.textContent = "VICTORY";
    title.style.cssText = `
      font-size: 64px;
      color: #44ff44;
      text-shadow: 0 0 30px rgba(68, 255, 68, 0.8);
      margin-bottom: 20px;
    `;

    // Subtitle
    const subtitle = document.createElement("p");
    subtitle.textContent = "All enemies eliminated!";
    subtitle.style.cssText = `
      font-size: 20px;
      color: #88ff88;
      margin-bottom: 40px;
    `;

    // Play again button
    const playAgainBtn = this.createButton("PLAY AGAIN", "#44ff44");
    playAgainBtn.addEventListener("click", () => {
      if (this.onRestart) this.onRestart();
    });

    // Main menu button
    const menuBtn = this.createButton("MAIN MENU", "#888");
    menuBtn.addEventListener("click", () => {
      if (this.onMainMenu) this.onMainMenu();
    });

    container.appendChild(title);
    container.appendChild(subtitle);
    container.appendChild(playAgainBtn);
    container.appendChild(menuBtn);
    this.victoryScreen.appendChild(container);
    document.body.appendChild(this.victoryScreen);
  }

  private showVictoryScreen(): void {
    if (this.victoryScreen) this.victoryScreen.style.display = "flex";
  }

  // ===== HELPER METHODS =====
  private getOverlayStyle(): string {
    return `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.85);
      display: none;
      justify-content: center;
      align-items: center;
      z-index: 2000;
      font-family: 'Segoe UI', Arial, sans-serif;
    `;
  }

  private createMenuContainer(): HTMLDivElement {
    const container = document.createElement("div");
    container.style.cssText = `
      text-align: center;
      padding: 40px;
    `;
    return container;
  }

  private createButton(text: string, color: string): HTMLButtonElement {
    const btn = document.createElement("button");
    btn.textContent = text;
    btn.style.cssText = `
      display: block;
      width: 250px;
      margin: 15px auto;
      padding: 15px 30px;
      font-size: 18px;
      font-weight: bold;
      color: ${color};
      background: transparent;
      border: 2px solid ${color};
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 2px;
    `;

    btn.addEventListener("mouseenter", () => {
      btn.style.background = color;
      btn.style.color = "#000";
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.background = "transparent";
      btn.style.color = color;
    });

    return btn;
  }

  dispose(): void {
    this.mainMenu?.remove();
    this.pauseMenu?.remove();
    this.gameOverScreen?.remove();
    this.victoryScreen?.remove();
  }
}
