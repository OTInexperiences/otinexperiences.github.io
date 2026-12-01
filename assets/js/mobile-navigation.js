(() => {
  const dialog = document.getElementById('oti-mobile-menu');
  const toggle = document.querySelector('.oti-menu-toggle');
  if (!dialog || !toggle || typeof dialog.showModal !== 'function') return;
  const nav = toggle.closest('nav');
  const mobile = window.matchMedia('(max-width: 600px)');
  toggle.hidden = false;
  nav.classList.add('oti-menu-ready');
  toggle.addEventListener('click', () => {
    if (!mobile.matches || dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add('oti-menu-open');
    toggle.setAttribute('aria-expanded', 'true');
  });
  dialog.querySelector('.oti-menu-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('oti-menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (mobile.matches) toggle.focus();
  });
  dialog.querySelectorAll('a').forEach(a => a.addEventListener('click', () => dialog.close()));
  const resize = () => { if (!mobile.matches && dialog.open) dialog.close(); };
  if (mobile.addEventListener) mobile.addEventListener('change', resize); else mobile.addListener(resize);
})();
