import { secHead } from "./parts.mjs";

export function viewMissing() {
  return '<section>' +
    secHead("404", "Nothing at that address") +
    '<p class="lede">That route does not exist. Choose Work, Résumé or Contact from the menu, or ' +
    '<a href="#/">go back to the overview</a>.</p>' +
  '</section>';
}
