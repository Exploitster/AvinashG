import { refreshLayout } from "../motion/engine.mjs";

export function skillDisclosure(id, listClass, items, label) {
  return '<div class="skill-disclosure"><ul id="' + id + '" class="' + listClass + '">' + items + '</ul><button type="button" class="skill-toggle" aria-expanded="false" aria-controls="' + id + '" aria-label="View more ' + label + '" data-skill-label="' + label + '">View more</button></div>';
}

function updateSkillRows(group) {
  var list = group.querySelector('ul');
  var button = group.querySelector('button');
  var items = Array.prototype.slice.call(list.children);
  var expanded = group.classList.contains('expanded');
  items.forEach(function (item) { if (item.hidden) item.hidden = false; });
  if (!items.length) { button.hidden = true; return; }
  var firstTop = items[0].offsetTop;
  var firstRow = items.map(function (item) { return Math.abs(item.offsetTop - firstTop) < 2; });
  var rowHeight = Math.max.apply(null, items.filter(function (_, i) { return firstRow[i]; }).map(function (item) { return item.offsetHeight; }));
  items.forEach(function (item, i) { item.hidden = !expanded && !firstRow[i]; });
  group.style.setProperty('--skill-row-height', (rowHeight + 1) + 'px');
  button.hidden = firstRow.every(function (inRow) { return inRow; });
  button.setAttribute('aria-expanded', String(expanded));
  button.textContent = expanded ? 'View less' : 'View more';
  button.setAttribute('aria-label', button.textContent + ' ' + button.getAttribute('data-skill-label'));
}

function updateSkillPreviews() {
  Array.prototype.forEach.call(document.querySelectorAll('.skill-disclosure'), updateSkillRows);
}
var skillPreviewWidth = window.innerWidth;
var skillPreviewFrame = null;
window.addEventListener('resize', function () {
  if (window.innerWidth === skillPreviewWidth) return;
  skillPreviewWidth = window.innerWidth;
  if (skillPreviewFrame !== null) return;
  skillPreviewFrame = requestAnimationFrame(function () {
    skillPreviewFrame = null;
    updateSkillPreviews();
  });
});
if (document.fonts) document.fonts.ready.then(updateSkillPreviews);

export function bindSkillDisclosures() {
  Array.prototype.forEach.call(document.querySelectorAll('.skill-disclosure'), function (group) {
    group.querySelector('button').addEventListener('click', function () {
      group.classList.toggle('expanded');
      updateSkillRows(group);
      refreshLayout();
    });
    updateSkillRows(group);
  });
}
