/* The v2 page's 3D scenes, bundled once with three.js into docs/vendor/v2-scene.js
   (global V2Scene) by scripts/build-site.mjs. Lenis (MIT, darkroom.engineering)
   and its snap add-on smooth the home route's scroll from key to key. */
export { mount } from "./kb-scene.mjs";
export { mountRide } from "./ride-scene.mjs";
export { default as Lenis } from "lenis";
export { default as Snap } from "lenis/snap";
