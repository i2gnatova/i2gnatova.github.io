// Enhance ordinary in-page links without hiding any portfolio content.
const home = document.querySelector('.portfolio-home');
if (home) {
  const header = home.querySelector('header');
  const main = home.querySelector('main');
  const links = [...header.querySelectorAll('[data-portfolio-view]')];
  const sections = Object.fromEntries(links.map(link => [
    link.dataset.portfolioView,
    document.getElementById(link.dataset.portfolioView)
  ]));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const contactDetails = sections.contact.querySelector('.contact-details');
  let highlightTimer;
  let scrollFrame;
  let navigatingUntil = 0;

  function updateHeaderOffset() {
    home.style.setProperty('--portfolio-header-offset', (header.offsetHeight + 20) + 'px');
  }
  updateHeaderOffset();
  if ('ResizeObserver' in window) new ResizeObserver(updateHeaderOffset).observe(header);
  window.addEventListener('resize', updateHeaderOffset);

  function setActive(view) {
    links.forEach(link => {
      if (link.dataset.portfolioView === view) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function navigate(view, {animate = true, focus = false} = {}) {
    const section = sections[view] || sections.overview;
    navigatingUntil = Date.now() + (animate && !reducedMotion.matches ? 1000 : 200);
    setActive(view);
    Object.values(sections).forEach(item => item.classList.remove('section-highlight'));
    contactDetails.classList.remove('section-highlight');
    clearTimeout(highlightTimer);
    if (view !== 'overview') {
      const highlight = view === 'contact' ? contactDetails : section;
      highlight.classList.add('section-highlight');
      highlightTimer = setTimeout(() => highlight.classList.remove('section-highlight'), 2200);
    }
    if (focus) {
      section.setAttribute('tabindex', '-1');
      section.focus({preventScroll: true});
    }
    if (view === 'overview') {
      window.scrollTo({top: 0, behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'});
    } else {
      section.scrollIntoView({block: 'start', behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant'});
    }
  }

  function currentHash() {
    const hash = window.location.hash.slice(1);
    return Object.hasOwn(sections, hash) ? hash : 'overview';
  }

  links.forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const view = link.dataset.portfolioView;
      const next = view === 'overview' ? window.location.pathname + window.location.search : '#' + view;
      if (currentHash() !== view || (view === 'overview' && window.location.hash)) {
        history.pushState(null, '', next);
      }
      navigate(view, {focus: true});
    });
  });
  window.addEventListener('hashchange', () => navigate(currentHash(), {animate: false}));
  window.addEventListener('popstate', () => navigate(currentHash(), {animate: false}));

  // Keep the active marker in sync as the reader moves through the page.
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      if (Date.now() < navigatingUntil) return;
      const threshold = header.offsetHeight + 80;
      let active = 'overview';
      for (const [view, section] of Object.entries(sections)) {
        if (section.getBoundingClientRect().top <= threshold) active = view;
      }
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) active = 'contact';
      setActive(active);
    });
  }, {passive: true});
  home.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.setAttribute('tabindex', '-1');
    main.focus();
  });
  if (window.location.hash && Object.hasOwn(sections, window.location.hash.slice(1))) {
    navigate(currentHash(), {animate: false});
  } else {
    setActive('overview');
  }
}
