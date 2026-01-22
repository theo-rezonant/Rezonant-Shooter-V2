/**
 * Minimap.ts
 * Top-down mini-map showing player and enemy positions
 * Context Window 8: HUD & Mini-map
 */

import { UniversalCamera } from "@babylonjs/core";
import { EnemyManager, Enemy, EnemyState } from "../EnemyManager";

export interface MinimapConfig {
  size: number;        // Canvas size in pixels
  worldScale: number;  // World units visible (radius)
  playerColor: string;
  enemyColor: string;
  deadEnemyColor: string;
  backgroundColor: string;
}

const DEFAULT_CONFIG: MinimapConfig = {
  size: 150,
  worldScale: 15,
  playerColor: "#00ff00",
  enemyColor: "#ff4444",
  deadEnemyColor: "#666666",
  backgroundColor: "rgba(0, 0, 0, 0.6)",
};

export class Minimap {
  private container: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: MinimapConfig;

  private camera: UniversalCamera;
  private enemyManager: EnemyManager;

  constructor(
    camera: UniversalCamera,
    enemyManager: EnemyManager,
    config: Partial<MinimapConfig> = {}
  ) {
    this.camera = camera;
    this.enemyManager = enemyManager;
    this.config = { ...DEFAULT_CONFIG, ...config };

    this.container = this.createContainer();
    this.canvas = this.createCanvas();
    this.ctx = this.canvas.getContext("2d")!;

    this.container.appendChild(this.canvas);
    document.body.appendChild(this.container);
  }

  private createContainer(): HTMLDivElement {
    const container = document.createElement("div");
    container.id = "minimap-container";
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1000;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 8px;
      overflow: hidden;
      user-select: none;
      pointer-events: none;
    `;
    return container;
  }

  private createCanvas(): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = this.config.size;
    canvas.height = this.config.size;
    canvas.style.cssText = `
      display: block;
      background: ${this.config.backgroundColor};
    `;
    return canvas;
  }

  private worldToMinimap(worldX: number, worldZ: number): { x: number; y: number } {
    const playerPos = this.camera.position;
    const relX = worldX - playerPos.x;
    const relZ = worldZ - playerPos.z;

    // Rotate by player's Y rotation so forward is always up
    const angle = -this.camera.rotation.y;
    const rotX = relX * Math.cos(angle) - relZ * Math.sin(angle);
    const rotZ = relX * Math.sin(angle) + relZ * Math.cos(angle);

    const center = this.config.size / 2;
    const scale = this.config.size / (this.config.worldScale * 2);

    return {
      x: center + rotX * scale,
      y: center - rotZ * scale, // Flip Z so forward is up
    };
  }

  private drawBackground(): void {
    this.ctx.fillStyle = this.config.backgroundColor;
    this.ctx.fillRect(0, 0, this.config.size, this.config.size);

    // Draw grid lines
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    this.ctx.lineWidth = 1;
    const gridSize = this.config.size / 6;
    for (let i = 1; i < 6; i++) {
      // Vertical
      this.ctx.beginPath();
      this.ctx.moveTo(i * gridSize, 0);
      this.ctx.lineTo(i * gridSize, this.config.size);
      this.ctx.stroke();
      // Horizontal
      this.ctx.beginPath();
      this.ctx.moveTo(0, i * gridSize);
      this.ctx.lineTo(this.config.size, i * gridSize);
      this.ctx.stroke();
    }

    // Draw border circle
    this.ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(
      this.config.size / 2,
      this.config.size / 2,
      this.config.size / 2 - 5,
      0,
      Math.PI * 2
    );
    this.ctx.stroke();
  }

  private drawPlayer(): void {
    const center = this.config.size / 2;

    // Player triangle (pointing up = forward)
    this.ctx.fillStyle = this.config.playerColor;
    this.ctx.beginPath();
    this.ctx.moveTo(center, center - 8); // Top point
    this.ctx.lineTo(center - 5, center + 5); // Bottom left
    this.ctx.lineTo(center + 5, center + 5); // Bottom right
    this.ctx.closePath();
    this.ctx.fill();

    // Glow effect
    this.ctx.shadowColor = this.config.playerColor;
    this.ctx.shadowBlur = 8;
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  private drawEnemy(enemy: Enemy): void {
    const pos = this.worldToMinimap(enemy.root.position.x, enemy.root.position.z);

    // Skip if outside minimap bounds
    if (pos.x < 0 || pos.x > this.config.size || pos.y < 0 || pos.y > this.config.size) {
      return;
    }

    const isDead = enemy.state === EnemyState.DEAD;
    const color = isDead ? this.config.deadEnemyColor : this.config.enemyColor;
    const size = isDead ? 4 : 6;

    // Enemy dot
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
    this.ctx.fill();

    // Glow for alive enemies
    if (!isDead) {
      this.ctx.shadowColor = color;
      this.ctx.shadowBlur = 6;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    // Attack indicator (pulsing ring)
    if (enemy.state === EnemyState.ATTACK) {
      this.ctx.strokeStyle = "#ff0000";
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
      this.ctx.stroke();
    }
  }

  update(): void {
    // Clear and redraw
    this.ctx.clearRect(0, 0, this.config.size, this.config.size);

    this.drawBackground();

    // Draw enemies
    const enemies = this.enemyManager.getEnemies();
    for (const enemy of enemies) {
      this.drawEnemy(enemy);
    }

    // Draw player on top
    this.drawPlayer();
  }

  dispose(): void {
    this.container.remove();
  }
}
