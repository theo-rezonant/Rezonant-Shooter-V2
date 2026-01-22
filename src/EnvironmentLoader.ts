/**
 * EnvironmentLoader.ts
 * Loads environment mesh and configures PBR lighting
 * Context Window 3: Environment & High-End Visuals
 */

import {
  Scene,
  SceneLoader,
  CubeTexture,
  AbstractMesh,
  PBRMaterial,
  Color3,
  HemisphericLight,
  Vector3,
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import { AssetConfig } from "./AssetConfig";

export interface EnvironmentMeshInfo {
  root: AbstractMesh;
  allMeshes: AbstractMesh[];
  floorMeshes: AbstractMesh[];
  wallMeshes: AbstractMesh[];
}

export class EnvironmentLoader {
  private scene: Scene;

  constructor(scene: Scene) {
    this.scene = scene;
  }

  async loadEnvironment(): Promise<EnvironmentMeshInfo> {
    const url = AssetConfig.environment.primary.url;

    // Import Cornell Box mesh
    const result = await SceneLoader.ImportMeshAsync("", url, "", this.scene);

    const allMeshes = result.meshes;
    const root = allMeshes[0];

    // Scale up the Cornell Box (it's quite small by default)
    root.scaling.setAll(10);

    // Identify floor and wall meshes for physics/collision
    const floorMeshes: AbstractMesh[] = [];
    const wallMeshes: AbstractMesh[] = [];

    for (const mesh of allMeshes) {
      const name = mesh.name.toLowerCase();
      mesh.checkCollisions = true;

      if (name.includes("floor") || name.includes("bottom")) {
        floorMeshes.push(mesh);
      } else if (
        name.includes("wall") ||
        name.includes("left") ||
        name.includes("right") ||
        name.includes("back")
      ) {
        wallMeshes.push(mesh);
      }
    }

    // Log mesh names for debugging
    console.log(
      "Environment meshes loaded:",
      allMeshes.map((m) => m.name)
    );

    return { root, allMeshes, floorMeshes, wallMeshes };
  }

  setupIBLLighting(): void {
    // Load HDR environment for image-based lighting
    const hdrUrl = AssetConfig.hdr.primary.url;
    const envTexture = CubeTexture.CreateFromPrefilteredData(hdrUrl, this.scene);
    this.scene.environmentTexture = envTexture;

    // Add subtle hemisphere light for ambient fill
    const hemiLight = new HemisphericLight(
      "hemiLight",
      new Vector3(0, 1, 0),
      this.scene
    );
    hemiLight.intensity = 0.3;
    hemiLight.diffuse = new Color3(1, 1, 1);
    hemiLight.groundColor = new Color3(0.2, 0.2, 0.3);
  }

  upgradeToPBR(): void {
    // Iterate through all materials and ensure PBR settings
    for (const material of this.scene.materials) {
      if (material instanceof PBRMaterial) {
        // Enable environment reflections
        material.environmentIntensity = 1.0;
        material.reflectionTexture = this.scene.environmentTexture;
      }
    }
  }
}
