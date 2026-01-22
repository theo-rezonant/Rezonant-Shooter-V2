/**
 * RenderingPipeline.ts
 * High-end rendering effects: bloom, MSAA, sharpening
 * Context Window 3: Environment & High-End Visuals
 */

import {
  Scene,
  DefaultRenderingPipeline,
  Camera,
} from "@babylonjs/core";

export class RenderingPipeline {
  private pipeline: DefaultRenderingPipeline;

  constructor(scene: Scene, camera: Camera) {
    // Create default rendering pipeline
    this.pipeline = new DefaultRenderingPipeline(
      "defaultPipeline",
      true, // HDR enabled
      scene,
      [camera]
    );

    this.configureEffects();
  }

  private configureEffects(): void {
    // MSAA (Multi-Sample Anti-Aliasing)
    this.pipeline.samples = 4;

    // Bloom effect
    this.pipeline.bloomEnabled = true;
    this.pipeline.bloomThreshold = 0.8;
    this.pipeline.bloomWeight = 0.3;
    this.pipeline.bloomKernel = 64;
    this.pipeline.bloomScale = 0.5;

    // Sharpening
    this.pipeline.sharpenEnabled = true;
    this.pipeline.sharpen.edgeAmount = 0.3;
    this.pipeline.sharpen.colorAmount = 1.0;

    // Chromatic aberration (subtle)
    this.pipeline.chromaticAberrationEnabled = false;

    // FXAA as fallback
    this.pipeline.fxaaEnabled = true;

    // Tone mapping for HDR
    this.pipeline.imageProcessingEnabled = true;
    this.pipeline.imageProcessing.toneMappingEnabled = true;
    this.pipeline.imageProcessing.toneMappingType = 1; // ACES
    this.pipeline.imageProcessing.exposure = 1.0;
    this.pipeline.imageProcessing.contrast = 1.1;
  }

  getPipeline(): DefaultRenderingPipeline {
    return this.pipeline;
  }

  // For damage vignette (Context Window 7)
  setVignetteEnabled(enabled: boolean): void {
    this.pipeline.imageProcessing.vignetteEnabled = enabled;
  }

  setVignetteWeight(weight: number): void {
    this.pipeline.imageProcessing.vignetteWeight = weight;
  }

  setVignetteColor(r: number, g: number, b: number, a: number): void {
    this.pipeline.imageProcessing.vignetteColor.set(r, g, b, a);
  }
}
