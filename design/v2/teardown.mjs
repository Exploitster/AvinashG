/*
 * Frees everything a scene holds on the GPU, then its WebGL context.
 *
 * renderer.dispose() alone leaves the context alive until the canvas is
 * garbage collected, and browsers cap live contexts (8 on Android Chrome,
 * 16 on desktop); past that they drop the oldest, which may be a scene that
 * is still on screen. forceContextLoss() hands the context back now.
 */
export function teardown(renderer, scene, extras = []) {
  const seen = new Set();
  const free = (thing) => { if (thing && !seen.has(thing) && typeof thing.dispose === "function") { seen.add(thing); thing.dispose(); } };
  scene.traverse((obj) => {
    free(obj.geometry);
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      for (const k in m) { const v = m[k]; if (v && v.isTexture) free(v); }
      free(m);
    }
  });
  if (scene.environment) free(scene.environment);
  if (scene.background && scene.background.isTexture) free(scene.background);
  extras.forEach(free);
  renderer.dispose();
  renderer.forceContextLoss();
}
