function preparePageLink(anchor) {
  var href = anchor.getAttribute("href") || "";
  if (!/^https?:/i.test(anchor.href) || (href.charAt(0) === "#" && href.indexOf("#/") !== 0)) return;
  if (anchor.hasAttribute("data-same-tab")) return;
  if (href.charAt(0) === "#" && document.body.hasAttribute("data-one-tab")) return; // the site's own pages stay in this tab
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
