/**
 * EnemyManager.ts
 * Enemy spawning, AI behavior, and state management
 * Context Window 6: NPC AI & Pathfinding
 */

import {
  Scene,
  SceneLoader,
  AbstractMesh,
  Vector3,
  TransformNode,
  AnimationGroup,
  UniversalCamera,
  MeshBuilder,
  StandardMaterial,
  Color3,
  AssetContainer,
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import { AssetConfig, EnemyConfig } from "./AssetConfig";

// AI States
export enum EnemyState {
  IDLE = "IDLE",
  CHASE = "CHASE",
  ATTACK = "ATTACK",
  DEAD = "DEAD",
}

// Single enemy instance
export interface Enemy {
  id: number;
  root: TransformNode;
  meshes: AbstractMesh[];
  animations: Map<string, AnimationGroup>;
  state: EnemyState;
  health: number;
  lastAttackTime: number;
  currentAnimation: AnimationGroup | null;
}

export class EnemyManager {
  private scene: Scene;
  private camera: UniversalCamera;
  private enemies: Enemy[] = [];
  private nextEnemyId = 0;
  private assetContainer: AssetContainer | null = null;
  private isLoaded = false;

  // Callbacks for game integration
  public onEnemyAttack: ((enemy: Enemy) => void) | null = null;
  public onEnemyDeath: ((enemy: Enemy) => void) | null = null;

  constructor(scene: Scene, camera: UniversalCamera) {
    this.scene = scene;
    this.camera = camera;

    // Register update loop
    this.scene.onBeforeRenderObservable.add(() => this.update());
  }

  async loadEnemyAssets(): Promise<void> {
    try {
      const url = AssetConfig.enemy.primary.url;
      console.log("Loading enemy asset from:", url);

      // Use AssetContainer for proper cloning with skeleton animations
      this.assetContainer = await SceneLoader.LoadAssetContainerAsync(
        "",
        url,
        this.scene
      );

      this.isLoaded = true;
      console.log(
        "Enemy assets loaded:",
        this.assetContainer.meshes.length,
        "meshes,",
        this.assetContainer.animationGroups.length,
        "animations"
      );
      console.log(
        "Available animations:",
        this.assetContainer.animationGroups.map((a) => a.name)
      );
    } catch (error) {
      console.error("Failed to load enemy assets:", error);
      this.isLoaded = false;
    }
  }

  spawnEnemy(position?: Vector3): Enemy | null {
    if (!this.isLoaded || !this.assetContainer) {
      console.warn("Enemy assets not loaded, creating placeholder");
      return this.spawnPlaceholderEnemy(position);
    }

    const id = this.nextEnemyId++;

    // Use provided position or random spawn point
    const spawnPos = position || this.getSpawnPosition();

    // Instantiate from asset container - this properly clones skeleton and animations
    const instances = this.assetContainer.instantiateModelsToScene(
      (name) => `enemy_${id}_${name}`,
      false // Don't clone materials (share them)
    );

    // Get the root node and meshes from the instantiation
    const rootNodes = instances.rootNodes;
    const animationGroups = instances.animationGroups;

    if (rootNodes.length === 0) {
      console.error("Failed to instantiate enemy model");
      return this.spawnPlaceholderEnemy(position);
    }

    // Create a parent transform node for positioning
    const root = new TransformNode(`enemy_${id}`, this.scene);
    root.position = spawnPos;

    // Apply scale from config
    const scale = AssetConfig.enemy.spawn.scale;
    root.scaling = new Vector3(scale.x, scale.y, scale.z);

    // Parent all instantiated nodes to our root
    const clonedMeshes: AbstractMesh[] = [];
    for (const node of rootNodes) {
      node.parent = root;
      // Collect all meshes
      if (node instanceof AbstractMesh) {
        clonedMeshes.push(node);
      }
      node.getChildMeshes().forEach((mesh) => clonedMeshes.push(mesh));
    }

    // Build animation map
    const animationMap = new Map<string, AnimationGroup>();
    for (const anim of animationGroups) {
      animationMap.set(anim.name, anim);
    }

    const enemy: Enemy = {
      id,
      root,
      meshes: clonedMeshes,
      animations: animationMap,
      state: EnemyState.IDLE,
      health: EnemyConfig.health,
      lastAttackTime: 0,
      currentAnimation: null,
    };

    this.enemies.push(enemy);

    // Start idle animation
    this.playAnimation(enemy, EnemyConfig.animations.idle);

    console.log(`Spawned enemy ${id} at`, spawnPos);
    return enemy;
  }

  private spawnPlaceholderEnemy(position?: Vector3): Enemy {
    const id = this.nextEnemyId++;
    const spawnPos = position || this.getSpawnPosition();

    // Create root
    const root = new TransformNode(`enemy_${id}`, this.scene);
    root.position = spawnPos;

    // Create simple capsule as placeholder
    const body = MeshBuilder.CreateCapsule(
      `enemy_${id}_body`,
      { height: 1.8, radius: 0.3 },
      this.scene
    );
    body.parent = root;
    body.position.y = 0.9;

    const material = new StandardMaterial(`enemy_${id}_mat`, this.scene);
    material.diffuseColor = new Color3(0.8, 0.2, 0.2);
    body.material = material;

    const enemy: Enemy = {
      id,
      root,
      meshes: [body],
      animations: new Map(),
      state: EnemyState.IDLE,
      health: EnemyConfig.health,
      lastAttackTime: 0,
      currentAnimation: null,
    };

    this.enemies.push(enemy);
    console.log(`Spawned placeholder enemy ${id} at`, spawnPos);
    return enemy;
  }

  private getSpawnPosition(): Vector3 {
    const positions = EnemyConfig.spawnPositions;
    const pos = positions[Math.floor(Math.random() * positions.length)];
    return new Vector3(pos.x, pos.y, pos.z);
  }

  spawnInitialEnemies(): void {
    const count = AssetConfig.enemy.spawn.initialCount;
    for (let i = 0; i < count; i++) {
      this.spawnEnemy();
    }
    console.log(`Spawned ${count} initial enemies`);
  }

  private update(): void {
    const deltaTime = this.scene.getEngine().getDeltaTime() / 1000;
    const playerPos = this.camera.position;

    for (const enemy of this.enemies) {
      if (enemy.state === EnemyState.DEAD) continue;

      this.updateEnemyAI(enemy, playerPos, deltaTime);
    }
  }

  private updateEnemyAI(
    enemy: Enemy,
    playerPos: Vector3,
    deltaTime: number
  ): void {
    const enemyPos = enemy.root.position;
    const distanceToPlayer = Vector3.Distance(enemyPos, playerPos);

    // State transitions based on distance
    const prevState = enemy.state;

    if (distanceToPlayer <= EnemyConfig.attackRange) {
      enemy.state = EnemyState.ATTACK;
    } else if (distanceToPlayer <= EnemyConfig.detectionRange) {
      enemy.state = EnemyState.CHASE;
    } else if (distanceToPlayer > EnemyConfig.loseTargetRange) {
      enemy.state = EnemyState.IDLE;
    }

    // Handle state behavior
    switch (enemy.state) {
      case EnemyState.IDLE:
        if (prevState !== EnemyState.IDLE) {
          this.playAnimation(enemy, EnemyConfig.animations.idle);
        }
        break;

      case EnemyState.CHASE:
        if (prevState !== EnemyState.CHASE) {
          this.playAnimation(enemy, EnemyConfig.animations.walk);
        }
        this.chasePlayer(enemy, playerPos, deltaTime);
        break;

      case EnemyState.ATTACK:
        if (prevState !== EnemyState.ATTACK) {
          this.playAnimation(
            enemy,
            EnemyConfig.animations.attack,
            EnemyConfig.animations.walk
          );
        }
        this.rotateTowardPlayer(enemy, playerPos, deltaTime);
        this.performAttack(enemy);
        break;
    }
  }

  private chasePlayer(
    enemy: Enemy,
    playerPos: Vector3,
    deltaTime: number
  ): void {
    // Rotate toward player
    this.rotateTowardPlayer(enemy, playerPos, deltaTime);

    // Move toward player
    const direction = playerPos.subtract(enemy.root.position);
    direction.y = 0; // Keep on ground plane
    direction.normalize();

    const moveAmount = EnemyConfig.moveSpeed * deltaTime;
    enemy.root.position.addInPlace(direction.scale(moveAmount));
  }

  private rotateTowardPlayer(
    enemy: Enemy,
    playerPos: Vector3,
    deltaTime: number
  ): void {
    const direction = playerPos.subtract(enemy.root.position);
    direction.y = 0;

    if (direction.length() > 0.01) {
      const targetAngle = Math.atan2(direction.x, direction.z);
      const currentAngle = enemy.root.rotation.y;

      // Smooth rotation
      let angleDiff = targetAngle - currentAngle;

      // Normalize angle difference to -PI to PI
      while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
      while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;

      const maxRotation = EnemyConfig.rotationSpeed * deltaTime;
      const rotation = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), maxRotation);

      enemy.root.rotation.y += rotation;
    }
  }

  private performAttack(enemy: Enemy): void {
    const now = Date.now();
    if (now - enemy.lastAttackTime < EnemyConfig.attackCooldown) return;

    enemy.lastAttackTime = now;

    // Trigger attack callback (for player damage)
    if (this.onEnemyAttack) {
      this.onEnemyAttack(enemy);
    }

    console.log(`Enemy ${enemy.id} attacks!`);
  }

  private playAnimation(
    enemy: Enemy,
    animationName: string,
    fallback?: string
  ): void {
    // Stop current animation
    if (enemy.currentAnimation) {
      enemy.currentAnimation.stop();
    }

    // Try to find and play animation
    let anim = enemy.animations.get(animationName);
    if (!anim && fallback) {
      anim = enemy.animations.get(fallback);
    }

    if (anim) {
      anim.start(true); // Loop
      enemy.currentAnimation = anim;
    }
  }

  damageEnemy(enemy: Enemy, damage: number): void {
    if (enemy.state === EnemyState.DEAD) return;

    enemy.health -= damage;
    console.log(`Enemy ${enemy.id} took ${damage} damage, health: ${enemy.health}`);

    if (enemy.health <= 0) {
      this.killEnemy(enemy);
    }
  }

  private killEnemy(enemy: Enemy): void {
    enemy.state = EnemyState.DEAD;

    // Play death animation if available
    const deathAnim = enemy.animations.get(EnemyConfig.animations.death);
    if (deathAnim) {
      if (enemy.currentAnimation) {
        enemy.currentAnimation.stop();
      }
      deathAnim.start(false); // Don't loop
      enemy.currentAnimation = deathAnim;
    }

    // Trigger death callback
    if (this.onEnemyDeath) {
      this.onEnemyDeath(enemy);
    }

    console.log(`Enemy ${enemy.id} killed!`);

    // Dispose after delay (for death animation)
    setTimeout(() => {
      this.disposeEnemy(enemy);
    }, 2000);
  }

  private disposeEnemy(enemy: Enemy): void {
    // Stop animations
    for (const anim of enemy.animations.values()) {
      anim.stop();
      anim.dispose();
    }

    // Dispose meshes
    for (const mesh of enemy.meshes) {
      mesh.dispose();
    }

    // Dispose root
    enemy.root.dispose();

    // Remove from array
    const idx = this.enemies.indexOf(enemy);
    if (idx > -1) {
      this.enemies.splice(idx, 1);
    }
  }

  // Check projectile collision with enemies
  checkProjectileHit(projectilePos: Vector3, projectileRadius: number = 0.2): Enemy | null {
    // Enemy model height at 1x scale is ~1.8 units
    const baseEnemyHeight = 1.8;
    const baseHitboxRadius = 0.5;
    const scale = AssetConfig.enemy.spawn.scale;

    for (const enemy of this.enemies) {
      if (enemy.state === EnemyState.DEAD) continue;

      const enemyPos = enemy.root.position.clone();
      // Center of enemy adjusted for scale
      enemyPos.y += (baseEnemyHeight / 2) * scale.y;

      const distance = Vector3.Distance(projectilePos, enemyPos);
      // Hitbox radius adjusted for scale
      const hitboxRadius = baseHitboxRadius * Math.max(scale.x, scale.z);
      if (distance < projectileRadius + hitboxRadius) {
        return enemy;
      }
    }
    return null;
  }

  getEnemies(): Enemy[] {
    return this.enemies;
  }

  getAliveEnemies(): Enemy[] {
    return this.enemies.filter((e) => e.state !== EnemyState.DEAD);
  }

  getEnemyCount(): number {
    return this.enemies.length;
  }

  // Reset all enemies (for game restart)
  reset(): void {
    // Dispose all enemies
    for (const enemy of [...this.enemies]) {
      this.disposeEnemy(enemy);
    }
    this.enemies = [];
    this.nextEnemyId = 0;
  }
}
