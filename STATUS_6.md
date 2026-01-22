# Context Window 6: NPC AI & Pathfinding

## Completed Tasks

### TODO 6.1 - Enemy Model Loading & Player Tracking AI (REZ-688) ✅

- [x] Load enemy character models from AssetConfig (HVGirl.glb)
- [x] Implement tracking logic (rotate toward + move toward camera.position)
- [x] Implement range-check for firing state
- [x] Implement death logic on projectile hit

### TODO 6.2 - Combat State Animations (REZ-689) ✅

- [x] Integrate animation system into state machine
- [x] Trigger attack state when within attack range
- [x] Smooth transitions from chase to attack state
- [x] Implement death animations (with fallback)

---

## AI State Machine

```
IDLE ─────► CHASE ─────► ATTACK
  ▲           │            │
  │           │            │
  └───────────┴────────────┘
                    │
                    ▼
                  DEAD
```

### States

| State  | Trigger Condition           | Behavior                           |
|--------|-----------------------------|------------------------------------|
| IDLE   | Player > 30 units away      | Stand still, play idle animation   |
| CHASE  | Player 5-20 units away      | Move toward player, play walk anim |
| ATTACK | Player < 5 units            | Face player, attack on cooldown    |
| DEAD   | Health <= 0                 | Play death anim, dispose after 2s  |

---

## Configuration Values (EnemyConfig)

```typescript
{
  // Movement
  moveSpeed: 2,           // units/second
  rotationSpeed: 3,       // radians/second

  // Detection
  detectionRange: 20,     // start chasing
  attackRange: 5,         // start attacking
  loseTargetRange: 30,    // return to idle

  // Combat
  health: 100,
  attackDamage: 10,       // from CombatConfig
  attackCooldown: 1500,   // ms between attacks

  // Spawning
  initialCount: 3,
  maxCount: 10,
}
```

---

## Files Created/Modified

### Created
- `src/EnemyManager.ts` - Enemy spawning, AI behavior, state management

### Modified
- `src/AssetConfig.ts` - Added EnemyConfig
- `src/WeaponManager.ts` - Added enemy hit detection in projectile update
- `src/main.ts` - Integrated EnemyManager

---

## Implementation Details

### Enemy Loading
- Loads HVGirl.glb as master template
- Clones meshes and animations for each spawned enemy
- Falls back to red capsule placeholder if asset fails

### Animation System
- Animations cloned per-enemy instance
- Maps animation names: Idle, Walking, Punch, Death
- Graceful fallback if animation not found

### Projectile Hit Detection
- WeaponManager checks projectile position against all enemies
- Hit radius: projectile 0.2 + enemy 0.5 = 0.7 total
- Damage: 25 per hit (4 hits to kill)

### Enemy Disposal
- Stops and disposes all animations
- Disposes all meshes
- Removes from enemy array
- 2 second delay after death for animation

---

## Testing Checklist

- [x] Enemies spawn at configured positions
- [x] Enemies chase player when in detection range
- [x] Enemies stop and attack when in attack range
- [x] Projectiles damage enemies
- [x] Enemies die after 4 hits (100hp / 25dmg)
- [x] Dead enemies are disposed after animation

---

## Next: Context Window 7 - Health Systems & Damage VFX
