# Context Window 1: Asset Discovery & Sourcing Manifest

## Objectives
- Map all external 3D assets needed for FPS game
- Create centralized AssetConfig for URL management
- Verify asset compatibility with Babylon.js
- Document technical decisions for asset loading

---

## Environment Mesh
| Property | Value |
|----------|-------|
| **Selected** | Cornell Box |
| **URL** | `https://assets.babylonjs.com/meshes/CornellBox/cornellBox.glb` |
| **Format** | GLB |
| **Notes** | Simple indoor room, good for testing physics/lighting |

**Alternative:** Custom arena or `house_scene.glb` if larger space needed

---

## Weapon Model (Gun)
| Property | Value |
|----------|-------|
| **Source** | Microsoft MixedRealityToolkit |
| **URL** | `https://raw.githubusercontent.com/Microsoft/MixedRealityToolkit/main/SpatialInput/Samples/DemoRoom/Media/Models/Gun.glb` |
| **Format** | GLB |
| **License** | MIT |
| **Parent Offset** | Position: (0.3, -0.3, 0.8), Rotation: (0, π, 0) |
| **Notes** | Pre-hosted on GitHub, reliable CDN via raw.githubusercontent |

**Fallback:** Local `/assets/gun.glb`

---

## Enemy Character (Animated)
| Property | Value |
|----------|-------|
| **Selected** | HVGirl |
| **URL** | `https://assets.babylonjs.com/meshes/HVGirl.glb` |
| **Format** | GLB |
| **Animations** | Walking, Idle (built-in) |
| **Notes** | Humanoid with animation groups |

**Alternatives:**
- `https://assets.babylonjs.com/meshes/dummy3.babylon` (YBot_Idle)
- `https://assets.babylonjs.com/meshes/Xbot.glb` (robot)

---

## Skybox/HDR Environment
| Property | Value |
|----------|-------|
| **Selected** | Room Environment |
| **URL** | `https://playground.babylonjs.com/textures/room.env` |
| **Size** | 4.92 MB |
| **Notes** | Indoor IBL lighting, good for PBR materials |

**Lightweight Alternative:** `Studio_Softbox_2Umbrellas_cube_specular.env` (203 KB)

---

## Technical Decisions

### Asset Loading Strategy
- Use `SceneLoader.ImportMeshAsync` for all meshes
- Preload critical assets before game start
- Lazy-load alternatives if primary fails

### File Formats
- **GLB preferred** - single binary, faster loading
- **GLTF** - acceptable, requires additional texture requests
- **.babylon** - legacy, use only if no GLB available

### Coordinate System
- Babylon.js uses left-handed Y-up
- Weapon offset calibrated for UniversalCamera at height 1.8

---

## Verification Status
- [x] Environment mesh reachable (HTTP 200) - `cornellBox.glb`
- [x] Weapon mesh reachable (HTTP 200) - Microsoft MRTK `Gun.glb`
- [x] Enemy mesh reachable (HTTP 200) - `HVGirl.glb`
- [x] HDR environment reachable (HTTP 200) - `room.env`

All URLs verified 2026-01-22.

---

## Next Steps
Proceed to Context Window 2: Project Foundation & Desktop Validation
