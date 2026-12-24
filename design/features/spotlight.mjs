/* where the pointer is, for the card spotlight */
document.addEventListener("pointermove", function (event) {
  if (event.pointerType !== "mouse" || !event.target.closest) return;
  var card = event.target.closest(".flip-face, .bento-cell, .door, .live-card, .contact-cell, .xp-row, .cap, .jr-end li");
  if (!card) return;
  var r = card.getBoundingClientRect();
  card.style.setProperty("--mx", Math.round(event.clientX - r.left) + "px");
  card.style.setProperty("--my", Math.round(event.clientY - r.top) + "px");
}, { passive: true });
