/**
 * main.ts
 * Entry point - Babylon.js Engine setup and render loop
 * Context Windows 2-9: Complete Game
 */

import { Engine, Scene, Color4, Vector3 } from "@babylonjs/core";
import { DeviceManager } from "./DeviceManager";
import { EnvironmentLoader, EnvironmentMeshInfo } from "./EnvironmentLoader";
import { RenderingPipeline } from "./RenderingPipeline";
import { PlayerController } from "./PlayerController";
import { PhysicsSetup } from "./PhysicsSetup";
import { WeaponManager } from "./WeaponManager";
import { EnemyManager } from "./EnemyManager";
import { PlayerState } from "./PlayerState";
import { HUD } from "./ui/HUD";
import { Minimap } from "./ui/Minimap";
import { GameStateManager } from "./GameStateManager";
import { Menus } from "./ui/Menus";

class Game {
  private canvas: HTMLCanvasElement;
  private engine: Engine;
  private scene: Scene;
  private environmentLoader: EnvironmentLoader;
  private renderingPipeline: RenderingPipeline | null = null;
  private environmentMeshInfo: EnvironmentMeshInfo | null = null;
  private playerController: PlayerController | null = null;
  private physicsSetup: PhysicsSetup;
  private weaponManager: WeaponManager | null = null;
  private enemyManager: EnemyManager | null = null;
  private playerState: PlayerState;
  private hud: HUD | null = null;
  private minimap: Minimap | null = null;
  private gameStateManager: GameStateManager;
  private menus: Menus | null = null;

  constructor() {
    // Get canvas element
    this.canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error("Canvas element not found");
    }

    // Check for desktop device before proceeding
    if (!DeviceManager.validateDesktop()) {
      throw new Error("Mobile device detected");
    }

    // Initialize Babylon.js Engine with antialiasing
    this.engine = new Engine(this.canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      antialias: true,
    });

    // Create scene
    this.scene = this.createScene();

    // Initialize environment loader
    this.environmentLoader = new EnvironmentLoader(this.scene);

    // Initialize physics setup
    this.physicsSetup = new PhysicsSetup(this.scene);

    // Initialize player state
    this.playerState = new PlayerState();

    // Initialize game state manager
    this.gameStateManager = new GameStateManager();

    // Setup responsive canvas
    this.setupResponsive();

    // Load assets and start render loop
    this.initializeAsync();
  }

  private createScene(): Scene {
    const scene = new Scene(this.engine);

    // Set clear color (dark background)
    scene.clearColor = new Color4(0.05, 0.05, 0.1, 1);

    // Enable collisions on scene
    scene.collisionsEnabled = true;

    // Set gravity for collision-based movement
    scene.gravity = new Vector3(0, -0.5, 0);

    return scene;
  }

  private async initializeAsync(): Promise<void> {
    try {
      // Initialize physics (optional - game works without it)
      await this.physicsSetup.initialize();

      // Setup IBL lighting first (needed for PBR)
      this.environmentLoader.setupIBLLighting();

      // Load environment mesh
      this.environmentMeshInfo = await this.environmentLoader.loadEnvironment();

      // Upgrade materials to use IBL
      this.environmentLoader.upgradeToPBR();

      // Create player controller with FPS camera
      this.playerController = new PlayerController(this.scene, this.canvas);

      // Setup rendering pipeline with the FPS camera
      this.renderingPipeline = new RenderingPipeline(
        this.scene,
        this.playerController.getCamera()
      );

      // Connect player state to rendering pipeline for damage vignette
      this.playerState.setRenderingPipeline(this.renderingPipeline);

      // Initialize weapon manager and load weapon
      this.weaponManager = new WeaponManager(
        this.scene,
        this.playerController.getCamera()
      );
      await this.weaponManager.loadWeapon();

      // Initialize enemy manager and load assets
      this.enemyManager = new EnemyManager(
        this.scene,
        this.playerController.getCamera()
      );
      await this.enemyManager.loadEnemyAssets();

      // Connect weapon manager to enemy manager for hit detection
      this.weaponManager.setEnemyManager(this.enemyManager);

      // Hook enemy attacks to player health
      this.enemyManager.onEnemyAttack = () => {
        if (this.gameStateManager.isPlaying()) {
          this.playerState.receiveEnemyAttack();
        }
      };

      // Set up player death callback -> game over
      this.playerState.onDeath = () => {
        console.log("GAME OVER - Player has died!");
        this.gameStateManager.gameOver();
        this.playerController?.releasePointerLock();
      };

      // Set up enemy death callback -> check for victory
      this.enemyManager.onEnemyDeath = () => {
        // Check if all enemies eliminated
        const alive = this.enemyManager?.getAliveEnemies().length ?? 0;
        console.log(`Enemy killed! ${alive} enemies remaining`);
        if (alive === 0) {
          console.log("VICTORY - All enemies eliminated!");
          this.gameStateManager.victory();
          this.playerController?.releasePointerLock();
        }
      };

      // Initialize HUD (health bar + ammo counter)
      this.hud = new HUD(this.playerState, this.weaponManager);

      // Initialize minimap
      this.minimap = new Minimap(
        this.playerController.getCamera(),
        this.enemyManager
      );

      // Initialize menus and connect callbacks
      this.menus = new Menus(this.gameStateManager);
      this.setupMenuCallbacks();

      console.log("Environment loaded:", this.environmentMeshInfo.allMeshes.length, "meshes");

      // Start render loop after assets are loaded
      this.startRenderLoop();

      console.log("Rezonant Shooter initialized - Press START to begin");
    } catch (error) {
      console.error("Failed to load assets:", error);
      // Start render loop anyway to show something
      this.startRenderLoop();
    }
  }

  private setupResponsive(): void {
    window.addEventListener("resize", () => {
      this.engine.resize();
    });
    this.engine.resize();
  }

  private setupMenuCallbacks(): void {
    if (!this.menus) return;

    // Start game
    this.menus.onStartGame = () => {
      // Spawn enemies if none exist (first start or after returning to menu)
      if (this.enemyManager && this.enemyManager.getEnemyCount() === 0) {
        this.enemyManager.spawnInitialEnemies();
      }
      this.gameStateManager.startGame();
      // Request pointer lock to start playing
      this.canvas.requestPointerLock();
    };

    // Resume from pause
    this.menus.onResume = () => {
      this.gameStateManager.resume();
      this.canvas.requestPointerLock();
    };

    // Restart game
    this.menus.onRestart = () => {
      this.restartGame();
    };

    // Return to main menu
    this.menus.onMainMenu = () => {
      // Reset game state for fresh start
      this.playerState.reset();
      this.playerController?.resetPosition();
      this.weaponManager?.reset();
      this.enemyManager?.reset();
      this.gameStateManager.returnToMenu();
      this.playerController?.releasePointerLock();
    };

    // Handle pause/resume for pointer lock
    this.gameStateManager.onPause = () => {
      this.playerController?.releasePointerLock();
    };
  }

  private restartGame(): void {
    // Reset player
    this.playerState.reset();
    this.playerController?.resetPosition();

    // Reset weapon
    this.weaponManager?.reset();

    // Reset enemies
    this.enemyManager?.reset();
    this.enemyManager?.spawnInitialEnemies();

    // Start playing
    this.gameStateManager.startGame();
    this.canvas.requestPointerLock();

    console.log("Game restarted!");
  }

  private startRenderLoop(): void {
    let lastTime = performance.now();

    this.engine.runRenderLoop(() => {
      const currentTime = performance.now();
      const deltaTime = (currentTime - lastTime) / 1000; // Convert to seconds
      lastTime = currentTime;

      // Only update game systems when playing
      if (this.gameStateManager.shouldUpdate()) {
        // Update player state (vignette fade, etc.)
        this.playerState.update(deltaTime);

        // Update HUD (ammo polling)
        if (this.hud) {
          this.hud.update();
        }

        // Update minimap
        if (this.minimap) {
          this.minimap.update();
        }
      }

      this.scene.render();
    });
  }

  getScene(): Scene {
    return this.scene;
  }

  getEngine(): Engine {
    return this.engine;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getPlayerController(): PlayerController | null {
    return this.playerController;
  }

  getRenderingPipeline(): RenderingPipeline | null {
    return this.renderingPipeline;
  }

  getEnvironmentMeshInfo(): EnvironmentMeshInfo | null {
    return this.environmentMeshInfo;
  }

  getWeaponManager(): WeaponManager | null {
    return this.weaponManager;
  }

  getEnemyManager(): EnemyManager | null {
    return this.enemyManager;
  }

  getPlayerState(): PlayerState {
    return this.playerState;
  }

  getGameStateManager(): GameStateManager {
    return this.gameStateManager;
  }
}

// Initialize game when DOM is ready
window.addEventListener("DOMContentLoaded", () => {
  try {
    new Game();
  } catch (error) {
    console.error("Failed to initialize game:", error);
  }
});
