# Context Window 4: Physics & Player Movement

## Completed Tasks

### TODO 4.1 - Physics Engine & Universal Camera (REZ-682) ✅
- [x] Initialize Havok physics plugin (async WASM loading)
- [x] Configure `UniversalCamera` as FPS camera
- [x] Set player height via start position (y: 2)
- [x] Configure collision ellipsoid (0.5, 0.9, 0.5)
- [x] Enable scene gravity (-0.5 y-axis)
- [x] Enable `camera.applyGravity` and `camera.checkCollisions`

### TODO 4.2 - WASD Input & Pointer Lock (REZ-683) ✅
- [x] Map WASD keys via `camera.keysUp/Down/Left/Right`
- [x] Implement Pointer Lock API on canvas click
- [x] Track pointer lock state for menu handling
- [x] Methods for reset position and release pointer lock

## Files Created/Modified

| File | Purpose |
|------|---------|
| `src/PlayerController.ts` | FPS camera + WASD + pointer lock |
| `src/PhysicsSetup.ts` | Havok physics initialization |
| `src/main.ts` | Integrated player controller + physics |

## Player Configuration

```typescript
PlayerConfig = {
  height: 1.8,
  speed: 0.5,
  collisionEllipsoid: { x: 0.5, y: 0.9, z: 0.5 },
  startPosition: { x: 0, y: 2, z: -5 },
}
```

## Camera Settings

| Setting | Value |
|---------|-------|
| `speed` | 0.5 |
| `angularSensibility` | 800 |
| `minZ` | 0.1 (near clipping) |
| `applyGravity` | true |
| `checkCollisions` | true |

## Controls

| Input | Action |
|-------|--------|
| W | Move forward |
| S | Move backward |
| A | Strafe left |
| D | Strafe right |
| Mouse | Look around |
| Click canvas | Enable pointer lock |
| Esc | Release pointer lock |

## Verification

- [x] TypeScript compiles without errors
- [x] WASD keys mapped to camera movement
- [x] Pointer lock enables on canvas click
- [x] Gravity pulls player down
- [x] Collision detection with environment meshes

## Next: Context Window 5

Weapon import, projectile firing, recoil system.
