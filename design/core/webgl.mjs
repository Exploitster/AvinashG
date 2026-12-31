/* Whether this browser can draw WebGL. Asked once: every probe is a context
   of its own, and browsers drop the oldest live one past their limit, which
   may be a scene on screen. The keyboard page asks in its HTML, to know
   whether to start fetching the scene, and leaves its answer in __webgl. */
var answer = window.__webgl;
export function canWebGL() {
  if (answer == null) {
    try {
      var c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl");
      answer = !!gl;
      var lose = gl && gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
    } catch (e) { answer = false; }
  }
  return answer;
}
