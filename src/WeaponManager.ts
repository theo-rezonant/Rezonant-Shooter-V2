/**
 * WeaponManager.ts
 * Weapon loading, projectile firing, recoil, and reload
 * Context Window 5: Weapon Mechanics & Projectiles
 */

import {
  Scene,
  SceneLoader,
  AbstractMesh,
  UniversalCamera,
  Vector3,
  MeshBuilder,
  StandardMaterial,
  Color3,
  TransformNode,
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import { AssetConfig, CombatConfig } from "./AssetConfig";
import { EnemyManager } from "./EnemyManager";

export interface WeaponState {
  ammo: number;
  maxAmmo: number;
  isReloading: boolean;
  canFire: boolean;
}

export class WeaponManager {
  private scene: Scene;
  private camera: UniversalCamera;
  private weaponMesh: AbstractMesh | null = null;
  private weaponParent: TransformNode;
  private projectiles: AbstractMesh[] = [];

  // State
  private ammo: number = CombatConfig.magazineSize;
  private isReloading = false;
  private lastFireTime = 0;

  // Recoil
  private recoilAmount = 0;

  // Enemy manager reference for hit detection
  private enemyManager: EnemyManager | null = null;

  constructor(scene: Scene, camera: UniversalCamera) {
    this.scene = scene;
    this.camera = camera;

    // Create parent node for weapon (attached to camera)
    this.weaponParent = new TransformNode("weaponParent", scene);
    this.weaponParent.parent = camera;

    // Position weapon relative to camera
    const offset = AssetConfig.weapon.offset.position;
    this.weaponParent.position = new Vector3(offset.x, offset.y, offset.z);

    // Setup input handlers
    this.setupInput();

    // Setup update loop for recoil recovery
    this.scene.onBeforeRenderObservable.add(() => this.update());
  }

  async loadWeapon(): Promise<void> {
    try {
      const url = AssetConfig.weapon.primary.url;
      const result = await SceneLoader.ImportMeshAsync("", url, "", this.scene);

      if (result.meshes.length > 0) {
        this.weaponMesh = result.meshes[0];
        this.weaponMesh.parent = this.weaponParent;

        // Apply scale
        const scale = AssetConfig.weapon.offset.scale;
        this.weaponMesh.scaling = new Vector3(scale.x, scale.y, scale.z);

        // Apply rotation
        const rot = AssetConfig.weapon.offset.rotation;
        this.weaponMesh.rotation = new Vector3(rot.x, rot.y, rot.z);

        console.log("Weapon loaded successfully");
      }
    } catch (error) {
      console.warn("Failed to load weapon mesh, creating placeholder:", error);
      this.createPlaceholderWeapon();
    }
  }

  private createPlaceholderWeapon(): void {
    // Create simple box as placeholder weapon
    const weapon = MeshBuilder.CreateBox("placeholderGun", {
      width: 0.1,
      height: 0.1,
      depth: 0.4,
    }, this.scene);

    const material = new StandardMaterial("gunMat", this.scene);
    material.diffuseColor = new Color3(0.2, 0.2, 0.2);
    weapon.material = material;

    weapon.parent = this.weaponParent;
    this.weaponMesh = weapon;
  }

  private setupInput(): void {
    // Fire on left mouse click
    this.scene.onPointerDown = (evt) => {
      if (evt.button === 0) {
        this.fire();
      }
    };

    // Reload on R key
    this.scene.onKeyboardObservable.add((kbInfo) => {
      if (kbInfo.type === 1 && kbInfo.event.key.toLowerCase() === "r") {
        this.reload();
      }
    });
  }

  private fire(): void {
    const now = Date.now();

    // Check if can fire
    if (this.isReloading) return;
    if (this.ammo <= 0) {
      this.reload();
      return;
    }
    if (now - this.lastFireTime < CombatConfig.fireRate) return;

    // Fire!
    this.lastFireTime = now;
    this.ammo--;

    // Create projectile
    this.createProjectile();

    // Apply recoil
    this.applyRecoil();

    console.log(`Fired! Ammo: ${this.ammo}/${CombatConfig.magazineSize}`);
  }

  private createProjectile(): void {
    // Create small sphere as projectile
    const projectile = MeshBuilder.CreateSphere("projectile", {
      diameter: 0.1,
    }, this.scene);

    const material = new StandardMaterial("projectileMat", this.scene);
    material.emissiveColor = new Color3(1, 0.8, 0);
    projectile.material = material;

    // Position at muzzle
    const muzzleOffset = AssetConfig.weapon.muzzleOffset;
    const forward = this.camera.getForwardRay().direction;
    const muzzlePos = this.camera.position.add(forward.scale(1));
    muzzlePos.y += muzzleOffset.y;
    projectile.position = muzzlePos;

    // Store direction for movement
    const direction = forward.clone();

    // Animate projectile movement
    const startTime = Date.now();
    const observer = this.scene.onBeforeRenderObservable.add(() => {
      const elapsed = Date.now() - startTime;

      // Move projectile
      const speed = CombatConfig.projectileSpeed * this.scene.getEngine().getDeltaTime() / 1000;
      projectile.position.addInPlace(direction.scale(speed));

      // Check enemy hit
      if (this.enemyManager) {
        const hitEnemy = this.enemyManager.checkProjectileHit(projectile.position);
        if (hitEnemy) {
          this.enemyManager.damageEnemy(hitEnemy, CombatConfig.damage.projectile);
          this.disposeProjectile(projectile, observer);
          return;
        }
      }

      // Check lifetime
      if (elapsed > CombatConfig.projectileLifetime) {
        this.disposeProjectile(projectile, observer);
      }
    });

    this.projectiles.push(projectile);
  }

  private disposeProjectile(projectile: AbstractMesh, observer: any): void {
    this.scene.onBeforeRenderObservable.remove(observer);
    const index = this.projectiles.indexOf(projectile);
    if (index > -1) {
      this.projectiles.splice(index, 1);
    }
    projectile.dispose();
  }

  private applyRecoil(): void {
    this.recoilAmount += CombatConfig.recoil.kickUp;
    this.camera.rotation.x -= CombatConfig.recoil.kickUp;
  }

  private update(): void {
    // Recover from recoil
    if (this.recoilAmount > 0) {
      const recovery = CombatConfig.recoil.kickUp / (CombatConfig.recoil.recovery * 60);
      this.recoilAmount = Math.max(0, this.recoilAmount - recovery);
      this.camera.rotation.x += recovery;
    }
  }

  private reload(): void {
    if (this.isReloading || this.ammo === CombatConfig.magazineSize) return;

    this.isReloading = true;
    console.log("Reloading...");

    setTimeout(() => {
      this.ammo = CombatConfig.magazineSize;
      this.isReloading = false;
      console.log("Reload complete!");
    }, CombatConfig.reloadTime);
  }

  getState(): WeaponState {
    return {
      ammo: this.ammo,
      maxAmmo: CombatConfig.magazineSize,
      isReloading: this.isReloading,
      canFire: !this.isReloading && this.ammo > 0 &&
               Date.now() - this.lastFireTime >= CombatConfig.fireRate,
    };
  }

  getProjectiles(): AbstractMesh[] {
    return this.projectiles;
  }

  setEnemyManager(enemyManager: EnemyManager): void {
    this.enemyManager = enemyManager;
  }

  // Reset weapon state (for game restart)
  reset(): void {
    this.ammo = CombatConfig.magazineSize;
    this.isReloading = false;
    this.recoilAmount = 0;

    // Dispose all projectiles
    for (const p of this.projectiles) {
      p.dispose();
    }
    this.projectiles = [];
  }
}
