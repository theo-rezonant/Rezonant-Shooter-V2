# Context Window 5: Weapon Mechanics & Projectiles

## Completed Tasks

### TODO 5.1 - Weapon Import & Projectile Fire Logic (REZ-685) ✅
- [x] Load weapon mesh from AssetConfig URL
- [x] Parent weapon to camera via TransformNode
- [x] Apply position/rotation/scale offsets from config
- [x] Implement `fire()` method with ammo check
- [x] Create projectile sphere at muzzle position
- [x] Animate projectile movement using `onBeforeRenderObservable`
- [x] Implement fire-rate limiter via timestamp check
- [x] Auto-dispose projectiles after lifetime expires
- [x] Fallback placeholder weapon if mesh fails to load

### TODO 5.2 - Procedural Recoil & Reloading (REZ-686) ✅
- [x] Implement camera recoil (kick up on fire)
- [x] Implement recoil recovery (gradual return)
- [x] Implement reload logic with R key
- [x] Reload lockout during reload animation
- [x] Auto-reload when ammo reaches 0
- [x] Prevent firing during reload state

## Files Created/Modified

| File | Purpose |
|------|---------|
| `src/WeaponManager.ts` | Weapon loading, firing, recoil, reload |
| `src/main.ts` | Integrated WeaponManager |

## Combat Configuration

```typescript
CombatConfig = {
  fireRate: 200,           // ms between shots
  projectileSpeed: 50,     // units/sec
  projectileLifetime: 3000, // ms before dispose
  magazineSize: 12,
  reloadTime: 2000,        // ms
  damage: {
    projectile: 25,
    enemyAttack: 10,
  },
  recoil: {
    kickUp: 0.02,          // radians
    recovery: 0.1,         // seconds to recover
  },
}
```

## Weapon Offset Configuration

```typescript
weapon.offset = {
  position: { x: 0.3, y: -0.3, z: 0.8 },
  rotation: { x: 0, y: Math.PI, z: 0 },
  scale: { x: 0.1, y: 0.1, z: 0.1 },
}
```

## Controls

| Input | Action |
|-------|--------|
| Left Click | Fire weapon |
| R | Reload |

## Verification

- [x] TypeScript compiles without errors
- [x] Weapon mesh loads and attaches to camera
- [x] Projectiles spawn at muzzle position
- [x] Projectiles travel in camera forward direction
- [x] Fire rate limits rapid clicking
- [x] Recoil kicks camera up, then recovers
- [x] Reload locks firing for reload duration
- [x] Ammo counter decrements on fire

## Next: Context Window 6

NPC AI, enemy loading, player tracking, death logic.
