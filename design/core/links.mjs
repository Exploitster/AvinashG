function preparePageLink(anchor) {
  var href = anchor.getAttribute("href") || "";
  if (!/^https?:/i.test(anchor.href) || (href.charAt(0) === "#" && href.indexOf("#/") !== 0)) return;
  if (anchor.hasAttribute("data-same-tab")) return;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.setAttribute("aria-description", "Opens in a new tab");
}
export function preparePageLinks() {
  Array.prototype.forEach.call(document.querySelectorAll("a[href]"), preparePageLink);
}
// Capture prepares dynamically generated assistant citations before navigation.
document.addEventListener("click", function (event) {
  var anchor = event.target.closest && event.target.closest("a[href]");
  if (anchor) preparePageLink(anchor);
}, true);
