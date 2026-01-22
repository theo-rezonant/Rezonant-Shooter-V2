# Context Window 3: Environment & High-End Visuals

## Completed Tasks

### TODO 3.1 - Load Environment Mesh (REZ-679) ✅
- [x] Import Cornell Box via `SceneLoader.ImportMeshAsync`
- [x] Scale mesh 10x (Cornell Box is small by default)
- [x] Enable `checkCollisions` on all meshes
- [x] Identify floor/wall meshes by name patterns
- [x] Log mesh names to console for debugging

### TODO 3.2 - Configure PBR Lighting (REZ-680) ✅
- [x] Initialize `DefaultRenderingPipeline` (HDR enabled)
- [x] Enable Bloom (threshold: 0.8, weight: 0.3, kernel: 64)
- [x] Enable MSAA (4 samples)
- [x] Enable Sharpening (edge: 0.3, color: 1.0)
- [x] Enable FXAA as fallback
- [x] ACES tone mapping with exposure 1.0, contrast 1.1
- [x] Load room.env for IBL lighting
- [x] Add HemisphericLight for ambient fill (intensity: 0.3)
- [x] Upgrade materials to use environment reflections

## Files Created/Modified

| File | Purpose |
|------|---------|
| `src/EnvironmentLoader.ts` | Environment mesh loading + IBL setup |
| `src/RenderingPipeline.ts` | Post-processing effects configuration |
| `src/main.ts` | Integrated environment + rendering pipeline |

## Mesh IDs for Physics (Context Window 4)

Cornell Box mesh structure - all meshes have `checkCollisions = true`:
- Root mesh at index 0
- Floor/wall detection via name patterns: "floor", "bottom", "wall", "left", "right", "back"

## Rendering Pipeline Settings

```typescript
{
  samples: 4,              // MSAA
  bloomEnabled: true,
  bloomThreshold: 0.8,
  bloomWeight: 0.3,
  bloomKernel: 64,
  sharpenEnabled: true,
  fxaaEnabled: true,
  toneMappingType: "ACES",
  exposure: 1.0,
  contrast: 1.1
}
```

## IBL Lighting Setup

- Environment texture: `room.env` (4.92 MB, indoor IBL)
- Hemisphere light: intensity 0.3, diffuse white, ground color blueish-gray

## Verification

- [x] TypeScript compiles without errors
- [x] Environment mesh loads from CDN
- [x] PBR materials receive environment reflections
- [x] Bloom/MSAA effects active

## Next: Context Window 4

Physics engine (Havok) + player movement (WASD + pointer lock).
