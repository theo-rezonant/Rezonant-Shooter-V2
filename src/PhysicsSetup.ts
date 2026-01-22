/**
 * PhysicsSetup.ts
 * Havok physics engine initialization
 * Context Window 4: Physics & Player Movement
 */

import { Scene, Vector3 } from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok";
import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";

export class PhysicsSetup {
  private scene: Scene;
  private havokPlugin: HavokPlugin | null = null;

  constructor(scene: Scene) {
    this.scene = scene;
  }

  async initialize(): Promise<void> {
    try {
      // Initialize Havok WASM
      const havokInstance = await HavokPhysics();

      // Create Havok plugin
      this.havokPlugin = new HavokPlugin(true, havokInstance);

      // Enable physics on scene with gravity
      this.scene.enablePhysics(new Vector3(0, -9.81, 0), this.havokPlugin);

      console.log("Havok physics initialized");
    } catch (error) {
      console.warn("Havok physics failed to initialize, using collision-only mode:", error);
      // Game will still work with collision detection, just no rigid body physics
    }
  }

  getPlugin(): HavokPlugin | null {
    return this.havokPlugin;
  }

  isEnabled(): boolean {
    return this.havokPlugin !== null;
  }
}
