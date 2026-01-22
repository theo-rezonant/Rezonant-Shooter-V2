/**
 * HUD.ts
 * Health bar and ammo counter display
 * Context Window 8: HUD & Mini-map
 */

import { PlayerState } from "../PlayerState";
import { WeaponManager, WeaponState } from "../WeaponManager";

export class HUD {
  private container: HTMLDivElement;
  private healthBar: HTMLDivElement;
  private healthFill: HTMLDivElement;
  private healthText: HTMLSpanElement;
  private ammoText: HTMLSpanElement;
  private reloadIndicator: HTMLDivElement;

  private playerState: PlayerState;
  private weaponManager: WeaponManager;
  private lastWeaponState: WeaponState | null = null;

  constructor(playerState: PlayerState, weaponManager: WeaponManager) {
    this.playerState = playerState;
    this.weaponManager = weaponManager;

    this.container = this.createContainer();
    this.healthBar = this.createHealthBar();
    this.healthFill = this.healthBar.querySelector(".health-fill") as HTMLDivElement;
    this.healthText = this.healthBar.querySelector(".health-text") as HTMLSpanElement;
    this.ammoText = this.createAmmoCounter();
    this.reloadIndicator = this.createReloadIndicator();

    this.container.appendChild(this.healthBar);
    this.container.appendChild(this.ammoText.parentElement!);
    this.container.appendChild(this.reloadIndicator);
    document.body.appendChild(this.container);

    this.setupHealthCallback();
    this.updateHealth(playerState.getHealth(), playerState.getMaxHealth());
    this.updateAmmo(weaponManager.getState());
  }

  private createContainer(): HTMLDivElement {
    const container = document.createElement("div");
    container.id = "hud-container";
    container.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 1000;
      font-family: 'Segoe UI', Arial, sans-serif;
      user-select: none;
      pointer-events: none;
    `;
    return container;
  }

  private createHealthBar(): HTMLDivElement {
    const wrapper = document.createElement("div");
    wrapper.className = "health-wrapper";
    wrapper.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    `;

    // Health icon
    const icon = document.createElement("span");
    icon.textContent = "+";
    icon.style.cssText = `
      color: #ff4444;
      font-size: 24px;
      font-weight: bold;
      text-shadow: 0 0 5px rgba(255, 68, 68, 0.5);
    `;

    // Health bar container
    const bar = document.createElement("div");
    bar.className = "health-bar";
    bar.style.cssText = `
      width: 200px;
      height: 20px;
      background: rgba(0, 0, 0, 0.6);
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 4px;
      overflow: hidden;
      position: relative;
    `;

    // Health fill
    const fill = document.createElement("div");
    fill.className = "health-fill";
    fill.style.cssText = `
      width: 100%;
      height: 100%;
      background: linear-gradient(to right, #ff4444, #ff6666);
      transition: width 0.2s ease-out;
    `;

    // Health text
    const text = document.createElement("span");
    text.className = "health-text";
    text.textContent = "100";
    text.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: white;
      font-size: 12px;
      font-weight: bold;
      text-shadow: 1px 1px 2px black;
    `;

    bar.appendChild(fill);
    bar.appendChild(text);
    wrapper.appendChild(icon);
    wrapper.appendChild(bar);

    return wrapper;
  }

  private createAmmoCounter(): HTMLSpanElement {
    const wrapper = document.createElement("div");
    wrapper.className = "ammo-wrapper";
    wrapper.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
    `;

    // Bullet icon
    const icon = document.createElement("span");
    icon.textContent = "|";
    icon.style.cssText = `
      color: #ffcc00;
      font-size: 24px;
      font-weight: bold;
      text-shadow: 0 0 5px rgba(255, 204, 0, 0.5);
    `;

    // Ammo text
    const text = document.createElement("span");
    text.className = "ammo-text";
    text.style.cssText = `
      color: white;
      font-size: 24px;
      font-weight: bold;
      text-shadow: 1px 1px 3px black;
      min-width: 80px;
    `;
    text.textContent = "12 / 12";

    wrapper.appendChild(icon);
    wrapper.appendChild(text);

    return text;
  }

  private createReloadIndicator(): HTMLDivElement {
    const indicator = document.createElement("div");
    indicator.className = "reload-indicator";
    indicator.style.cssText = `
      color: #ffcc00;
      font-size: 14px;
      font-weight: bold;
      text-shadow: 1px 1px 2px black;
      margin-top: 5px;
      opacity: 0;
      transition: opacity 0.2s;
    `;
    indicator.textContent = "RELOADING...";
    return indicator;
  }

  private setupHealthCallback(): void {
    this.playerState.onHealthChange = (health: number, maxHealth: number) => {
      this.updateHealth(health, maxHealth);
    };
  }

  private updateHealth(health: number, maxHealth: number): void {
    const percent = (health / maxHealth) * 100;
    this.healthFill.style.width = `${percent}%`;
    this.healthText.textContent = Math.round(health).toString();

    // Change color based on health
    if (percent <= 25) {
      this.healthFill.style.background = "linear-gradient(to right, #ff0000, #ff3333)";
    } else if (percent <= 50) {
      this.healthFill.style.background = "linear-gradient(to right, #ff6600, #ff9933)";
    } else {
      this.healthFill.style.background = "linear-gradient(to right, #ff4444, #ff6666)";
    }
  }

  private updateAmmo(state: WeaponState): void {
    this.ammoText.textContent = `${state.ammo} / ${state.maxAmmo}`;

    // Low ammo warning
    if (state.ammo <= 3 && state.ammo > 0) {
      this.ammoText.style.color = "#ff6600";
    } else if (state.ammo === 0) {
      this.ammoText.style.color = "#ff0000";
    } else {
      this.ammoText.style.color = "white";
    }

    // Reload indicator
    this.reloadIndicator.style.opacity = state.isReloading ? "1" : "0";
  }

  update(): void {
    const state = this.weaponManager.getState();
    // Only update DOM if state changed
    if (
      !this.lastWeaponState ||
      state.ammo !== this.lastWeaponState.ammo ||
      state.isReloading !== this.lastWeaponState.isReloading
    ) {
      this.updateAmmo(state);
      this.lastWeaponState = { ...state };
    }
  }

  dispose(): void {
    this.playerState.onHealthChange = null;
    this.container.remove();
  }
}
