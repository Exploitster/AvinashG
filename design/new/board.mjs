/* The redesigned board: the shared keys (keyboard/keys.mjs) in the places the
   owner drew them, each with a filled, coloured icon from one family
   (assets/images/icons/). The career runs along the number row, oldest first;
   the projects sit on the arrow keys, which still move along the board when
   pressed on a real keyboard; the space bar asks and Enter connects. */
function pic(name) { return "images/icons/" + name + ".svg"; }

export var NEW_BOARD = {
  fest: { code: "Digit1" }, aiesec: { code: "Digit2" }, yapita: { code: "Digit3" },
  // the two main jobs light up in their company's colour
  cordelia: { code: "Digit4", glow: "#d1527d" }, chat360: { code: "Digit5", glow: "#2f86f0" },
  nosh: { code: "Digit6" }, ef: { code: "Digit7" }, mu: { code: "Digit8" },
  p1: { code: "ArrowUp" }, p2: { code: "ArrowLeft" }, p3: { code: "ArrowDown", pic: pic("box") }, p4: { code: "ArrowRight", pic: pic("team") },
  story: { pic: pic("mic") },
  about: { pic: pic("person") }, experience: { pic: pic("briefcase") }, work: { pic: pic("trophy") },
  lab: { pic: pic("lab") }, thinking: { pic: pic("lightbulb") }, beyond: { pic: pic("planet") },
  trip: { pic: pic("pin") }, youtube: { pic: pic("video") }, storypage: { pic: pic("book") },
  contact: { pic: pic("mail") }, connect: { pic: pic("call") }, shift: { code: "Enter", pic: pic("call") },
  top: { pic: pic("home") }, ask: { code: "Space", pic: pic("assistant"), label: "Ask about my work" },
  linkedin: { pic: pic("linkedin") }, rate: { pic: pic("star") }
};

/* how the 3D board is made: the story's screen four keys wide, and graphite
   caps, a step lighter than black, with the coloured icons on darker ones. drag:
   the board can be dragged about by finger or cursor (keyboard/drag.mjs) */
export var NEW_LOOK = { storyWidth: 4, cap: 0x0f1112, face: "#131516", content: "#0d0f10", drag: true };
