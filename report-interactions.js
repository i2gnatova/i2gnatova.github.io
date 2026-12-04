// Local, dependency-free country explorer. Hover previews; click/tap pins.
document.querySelectorAll('[data-rate-map]').forEach((root) => {
  const stage = root.querySelector('.rate-map-stage');
  const tooltip = root.querySelector('.rate-tooltip');
  const selection = root.querySelector('.rate-selection');
  const controls = [...root.querySelectorAll('[data-country]')];
  const countries = new Map([...root.querySelectorAll('button[data-country]')]
    .map(button => [button.dataset.country, button.dataset]));
  let pinned = null;
  let preview = null;

  function render() {
    const active = preview || pinned;
    root.classList.toggle('has-selection', Boolean(active));
    controls.forEach(control => {
      control.classList.toggle('is-active', control.dataset.country === active);
      control.setAttribute('aria-pressed', String(control.dataset.country === pinned));
    });
    const country = countries.get(active);
    selection.querySelector('strong').textContent = country ? country.name : 'Explore nine outsourcing markets';
    selection.querySelector('span').textContent = country
      ? 'US$' + country.rate + ' per person / hour · 2024 benchmark'
      : 'Select a country to see its historical hourly rate.';
  }

  function showTooltip(event, id) {
    const country = countries.get(id);
    if (!country || event.pointerType === 'touch') return;
    tooltip.textContent = country.name + ' · US$' + country.rate + '/hour';
    tooltip.hidden = false;
    const bounds = stage.getBoundingClientRect();
    const left = Math.max(6, Math.min(event.clientX - bounds.left + 12, bounds.width - tooltip.offsetWidth - 6));
    const top = Math.max(6, Math.min(event.clientY - bounds.top + 12, bounds.height - tooltip.offsetHeight - 6));
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
  }

  function clear() {
    pinned = preview = null;
    tooltip.hidden = true;
    render();
  }

  controls.forEach(control => {
    const id = control.dataset.country;
    const isMap = control.classList.contains('rate-country');
    control.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch') return;
      preview = id;
      render();
      if (isMap) showTooltip(event, id);
    });
    if (isMap) control.addEventListener('pointermove', event => showTooltip(event, id));
    control.addEventListener('pointerleave', () => {
      preview = control.matches(':focus-visible') ? id : null;
      tooltip.hidden = true;
      render();
    });
    control.addEventListener('focus', () => {
      preview = id;
      render();
    });
    control.addEventListener('blur', () => {
      preview = null;
      tooltip.hidden = true;
      render();
    });
    control.addEventListener('click', () => {
      pinned = pinned === id ? null : id;
      preview = null;
      render();
    });
    if (isMap) control.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        control.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    });
  });
  root.querySelector('.rate-clear').addEventListener('click', clear);
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') clear();
  });
  render();
});
