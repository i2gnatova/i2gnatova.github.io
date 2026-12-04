const explorer = document.querySelector('.network-explorer');
const locator = explorer.querySelector('.network-locator');
const entries = [...explorer.querySelectorAll('details')];

function selectEntry(entry) {
  for (const item of entries) item.open = item === entry;
  locator.style.left = entry.dataset.x + '%';
  locator.style.top = entry.dataset.y + '%';
  locator.hidden = false;
}

for (const entry of entries) {
  const summary = entry.querySelector('summary');
  summary.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') selectEntry(entry);
  });
  summary.addEventListener('focus', () => selectEntry(entry));
  summary.addEventListener('click', event => {
    event.preventDefault();
    selectEntry(entry);
  });
}
explorer.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    for (const entry of entries) entry.open = false;
    locator.hidden = true;
  }
});
