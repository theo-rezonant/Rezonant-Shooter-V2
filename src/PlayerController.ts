/**
 * PlayerController.ts
 * FPS camera setup with WASD movement and pointer lock
 * Context Window 4: Physics & Player Movement
 */

import {
  Scene,
  UniversalCamera,
  Vector3,
} from "@babylonjs/core";
import { PlayerConfig } from "./AssetConfig";

export class PlayerController {
  private scene: Scene;
  private canvas: HTMLCanvasElement;
  private camera: UniversalCamera;
  private isPointerLocked = false;

  constructor(scene: Scene, canvas: HTMLCanvasElement) {
    this.scene = scene;
    this.canvas = canvas;
    this.camera = this.createFPSCamera();
    this.setupPointerLock();
  }

  private createFPSCamera(): UniversalCamera {
    const startPos = new Vector3(
      PlayerConfig.startPosition.x,
      PlayerConfig.startPosition.y,
      PlayerConfig.startPosition.z
    );

    const camera = new UniversalCamera("fpsCamera", startPos, this.scene);

    // Set camera target forward
    camera.setTarget(new Vector3(0, PlayerConfig.startPosition.y, 0));

    // FPS controls
    camera.attachControl(this.canvas, true);

    // Movement speed
    camera.speed = PlayerConfig.speed;
    camera.angularSensibility = 800;

    // Collision ellipsoid (player hitbox)
    camera.ellipsoid = new Vector3(
      PlayerConfig.collisionEllipsoid.x,
      PlayerConfig.collisionEllipsoid.y,
      PlayerConfig.collisionEllipsoid.z
    );
    camera.ellipsoidOffset = new Vector3(0, PlayerConfig.collisionEllipsoid.y, 0);

    // Enable gravity and collisions
    camera.applyGravity = true;
    camera.checkCollisions = true;

    // Minimum Z for near clipping (weapon visibility)
    camera.minZ = 0.1;

    // Setup WASD keys
    camera.keysUp = [87]; // W
    camera.keysDown = [83]; // S
    camera.keysLeft = [65]; // A
    camera.keysRight = [68]; // D

    // Set as active camera
    this.scene.activeCamera = camera;

    return camera;
  }

  private setupPointerLock(): void {
    // Request pointer lock on canvas click
    this.canvas.addEventListener("click", () => {
      if (!this.isPointerLocked) {
        this.canvas.requestPointerLock();
      }
    });

    // Handle pointer lock change
    document.addEventListener("pointerlockchange", () => {
      this.isPointerLocked = document.pointerLockElement === this.canvas;
      console.log("Pointer lock:", this.isPointerLocked);
    });

    // Handle pointer lock error
    document.addEventListener("pointerlockerror", () => {
      console.error("Pointer lock error");
    });
  }

  getCamera(): UniversalCamera {
    return this.camera;
  }

  isLocked(): boolean {
    return this.isPointerLocked;
  }

  // Reset player position (for game restart)
  resetPosition(): void {
    this.camera.position = new Vector3(
      PlayerConfig.startPosition.x,
      PlayerConfig.startPosition.y,
      PlayerConfig.startPosition.z
    );
    this.camera.rotation = Vector3.Zero();
  }

  // Release pointer lock (for menus)
  releasePointerLock(): void {
    if (this.isPointerLocked) {
      document.exitPointerLock();
    }
  }
}
