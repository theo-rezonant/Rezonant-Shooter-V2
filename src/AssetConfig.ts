/**
 * AssetConfig.ts
 * Centralized configuration for all external 3D assets
 * Context Window 1: Asset Discovery & Sourcing Manifest
 */

export const AssetConfig = {
  // Environment Mesh - Indoor room for FPS arena
  environment: {
    primary: {
      url: "https://assets.babylonjs.com/meshes/CornellBox/cornellBox.glb",
      name: "Cornell Box",
      format: "glb",
    },
    fallback: {
      url: "https://assets.babylonjs.com/meshes/house_scene.glb",
      name: "House Scene",
      format: "glb",
    },
  },

  // Weapon Model - Gun for player
  // Source: Microsoft MixedRealityToolkit (MIT License)
  weapon: {
    primary: {
      url: "https://raw.githubusercontent.com/Microsoft/MixedRealityToolkit/main/SpatialInput/Samples/DemoRoom/Media/Models/Gun.glb",
      name: "MixedReality Gun",
      format: "glb",
    },
    fallback: {
      url: "/assets/gun.glb", // Place custom gun model here if needed
      name: "Local Gun",
      format: "glb",
    },
    // Parent offset relative to camera
    offset: {
      position: { x: 0.3, y: -0.3, z: 0.8 },
      rotation: { x: 0, y: Math.PI, z: 0 },
      scale: { x: 0.1, y: 0.1, z: 0.1 },
    },
    // Muzzle position for projectile spawn (relative to weapon)
    muzzleOffset: { x: 0, y: 0.05, z: 0.3 },
  },

  // Enemy Character - Animated humanoid
  enemy: {
    primary: {
      url: "https://assets.babylonjs.com/meshes/HVGirl.glb",
      name: "HVGirl",
      format: "glb",
      animations: ["Walking", "Idle"],
    },
    alternatives: [
      {
        url: "https://assets.babylonjs.com/meshes/dummy3.babylon",
        name: "Dummy3",
        format: "babylon",
        animations: ["YBot_Idle"],
      },
      {
        url: "https://assets.babylonjs.com/meshes/Xbot.glb",
        name: "Xbot",
        format: "glb",
        animations: [],
      },
    ],
    // Spawn configuration
    spawn: {
      initialCount: 3,
      maxCount: 10,
      spawnInterval: 30000, // ms between spawning new enemies
      scale: { x: 1.0, y: 1.0, z: 1.0 },
    },
  },

  // HDR Environment for IBL lighting
  hdr: {
    primary: {
      url: "https://playground.babylonjs.com/textures/room.env",
      name: "Room Environment",
      sizeKB: 4920,
    },
    lightweight: {
      url: "https://playground.babylonjs.com/textures/Studio_Softbox_2Umbrellas_cube_specular.env",
      name: "Studio Softbox",
      sizeKB: 203,
    },
  },

  // Skybox textures (if needed separately from HDR)
  skybox: {
    url: "https://playground.babylonjs.com/textures/skybox",
    extensions: ["_px.jpg", "_py.jpg", "_pz.jpg", "_nx.jpg", "_ny.jpg", "_nz.jpg"],
  },
} as const;

// Player configuration constants
export const PlayerConfig = {
  height: 1.8,
  speed: 0.5,
  jumpForce: 5,
  collisionEllipsoid: { x: 0.5, y: 0.9, z: 0.5 },
  startPosition: { x: 0, y: 2, z: -5 },
  health: {
    max: 100,
    regenRate: 0, // health per second (0 = no regen)
  },
};

// Weapon/combat configuration
export const CombatConfig = {
  fireRate: 200, // ms between shots
  projectileSpeed: 50,
  projectileLifetime: 3000, // ms before auto-dispose
  magazineSize: 12,
  reloadTime: 2000, // ms
  damage: {
    projectile: 25,
    enemyAttack: 10,
  },
  recoil: {
    kickUp: 0.02, // radians
    recovery: 0.1, // seconds to recover
  },
};

// Enemy AI configuration
export const EnemyConfig = {
  // Movement
  moveSpeed: 2, // units per second
  rotationSpeed: 3, // radians per second

  // Detection
  detectionRange: 20, // units - start chasing when player in range
  attackRange: 5, // units - start attacking when player in range
  loseTargetRange: 30, // units - stop chasing if player too far

  // Combat
  health: 100,
  attackDamage: CombatConfig.damage.enemyAttack,
  attackCooldown: 1500, // ms between attacks

  // Spawning
  spawnPositions: [
    { x: 3, y: 0, z: 3 },
    { x: -3, y: 0, z: 3 },
    { x: 3, y: 0, z: -3 },
    { x: -3, y: 0, z: -3 },
    { x: 0, y: 0, z: 5 },
  ],

  // Animation mapping (for HVGirl.glb)
  animations: {
    idle: "Idle",
    walk: "Walking",
    attack: "Punch", // fallback to Walking if not found
    death: "Death", // fallback to none
  },
};

// Asset base URLs for convenience
export const AssetBaseUrls = {
  babylonMeshes: "https://assets.babylonjs.com/meshes/",
  babylonTextures: "https://playground.babylonjs.com/textures/",
  microsoftMRTK: "https://raw.githubusercontent.com/Microsoft/MixedRealityToolkit/main/",
};
