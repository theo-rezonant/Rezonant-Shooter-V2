/**
 * PlayerState.ts
 * Player health management, damage handling, and death state
 * Context Window 7: Health Systems
 */

import { PlayerConfig, CombatConfig } from "./AssetConfig";
import { RenderingPipeline } from "./RenderingPipeline";

export enum PlayerStatus {
  ALIVE = "ALIVE",
  DEAD = "DEAD",
}

export class PlayerState {
  private health: number;
  private maxHealth: number;
  private status: PlayerStatus;
  private renderingPipeline: RenderingPipeline | null = null;

  // Vignette animation state
  private vignetteIntensity: number = 0;
  private vignetteTargetIntensity: number = 0;
  private vignetteFadeSpeed: number = 3; // units per second

  // Callbacks for external systems
  public onDamage: ((damage: number, currentHealth: number) => void) | null = null;
  public onDeath: (() => void) | null = null;
  public onHealthChange: ((health: number, maxHealth: number) => void) | null = null;

  constructor() {
    this.maxHealth = PlayerConfig.health.max;
    this.health = this.maxHealth;
    this.status = PlayerStatus.ALIVE;
  }

  /**
   * Connect rendering pipeline for damage vignette effect
   */
  setRenderingPipeline(pipeline: RenderingPipeline): void {
    this.renderingPipeline = pipeline;
    // Initialize vignette as disabled
    this.renderingPipeline.setVignetteEnabled(false);
  }

  /**
   * Apply damage to player
   * @param amount Damage amount to apply
   * @returns Actual damage dealt (capped at remaining health)
   */
  takeDamage(amount: number): number {
    if (this.status === PlayerStatus.DEAD) return 0;

    const actualDamage = Math.min(amount, this.health);
    this.health -= actualDamage;

    console.log(`Player took ${actualDamage} damage, health: ${this.health}/${this.maxHealth}`);

    // Trigger damage vignette
    this.triggerDamageVignette();

    // Notify listeners
    if (this.onDamage) {
      this.onDamage(actualDamage, this.health);
    }
    if (this.onHealthChange) {
      this.onHealthChange(this.health, this.maxHealth);
    }

    // Check for death
    if (this.health <= 0) {
      this.die();
    }

    return actualDamage;
  }

  /**
   * Handle enemy attack (convenience method using config damage)
   */
  receiveEnemyAttack(): void {
    this.takeDamage(CombatConfig.damage.enemyAttack);
  }

  /**
   * Trigger red vignette effect for damage feedback
   */
  private triggerDamageVignette(): void {
    if (!this.renderingPipeline) return;

    // Set red vignette color
    this.renderingPipeline.setVignetteColor(1, 0, 0, 1); // Red
    this.renderingPipeline.setVignetteEnabled(true);

    // Calculate intensity based on health (more intense at lower health)
    const healthPercent = this.health / this.maxHealth;
    const baseIntensity = 3; // Base vignette intensity on damage
    const lowHealthBonus = (1 - healthPercent) * 2; // Extra intensity at low health

    this.vignetteTargetIntensity = baseIntensity + lowHealthBonus;
    this.vignetteIntensity = this.vignetteTargetIntensity;

    this.renderingPipeline.setVignetteWeight(this.vignetteIntensity);
  }

  /**
   * Update vignette fade animation (call each frame)
   * @param deltaTime Time since last frame in seconds
   */
  update(deltaTime: number): void {
    if (!this.renderingPipeline) return;

    // Fade out vignette over time
    if (this.vignetteIntensity > 0) {
      this.vignetteIntensity -= this.vignetteFadeSpeed * deltaTime;

      if (this.vignetteIntensity <= 0) {
        this.vignetteIntensity = 0;
        this.renderingPipeline.setVignetteEnabled(false);
      } else {
        this.renderingPipeline.setVignetteWeight(this.vignetteIntensity);
      }
    }

    // Persistent low-health vignette when health is critical
    if (this.health > 0 && this.health <= 25) {
      const pulseIntensity = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;
      if (this.vignetteIntensity < pulseIntensity) {
        this.vignetteIntensity = pulseIntensity;
        this.renderingPipeline.setVignetteEnabled(true);
        this.renderingPipeline.setVignetteWeight(this.vignetteIntensity);
      }
    }
  }

  /**
   * Handle player death
   */
  private die(): void {
    if (this.status === PlayerStatus.DEAD) return;

    this.status = PlayerStatus.DEAD;
    this.health = 0;
    console.log("Player died!");

    // Full red vignette on death
    if (this.renderingPipeline) {
      this.renderingPipeline.setVignetteEnabled(true);
      this.renderingPipeline.setVignetteColor(0.5, 0, 0, 1); // Dark red
      this.renderingPipeline.setVignetteWeight(5);
    }

    // Notify listeners
    if (this.onDeath) {
      this.onDeath();
    }
  }

  /**
   * Reset player to full health (for respawn)
   */
  reset(): void {
    this.health = this.maxHealth;
    this.status = PlayerStatus.ALIVE;
    this.vignetteIntensity = 0;

    if (this.renderingPipeline) {
      this.renderingPipeline.setVignetteEnabled(false);
    }

    if (this.onHealthChange) {
      this.onHealthChange(this.health, this.maxHealth);
    }

    console.log("Player reset to full health");
  }

  // Getters
  getHealth(): number {
    return this.health;
  }

  getMaxHealth(): number {
    return this.maxHealth;
  }

  getHealthPercent(): number {
    return this.health / this.maxHealth;
  }

  getStatus(): PlayerStatus {
    return this.status;
  }

  isAlive(): boolean {
    return this.status === PlayerStatus.ALIVE;
  }

  isDead(): boolean {
    return this.status === PlayerStatus.DEAD;
  }
}
