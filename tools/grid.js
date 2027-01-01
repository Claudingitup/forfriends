(() => {
  // A click on a card (or a link ending in #<mod id>) moves the real card into the dialog and back again on close.
  const sheet = document.querySelector('.sheet'), ids = [...document.querySelectorAll('.cell[data-mod]')].map(c => c.dataset.mod);
  if (!sheet || !sheet.showModal) return;
  const play = el => el.querySelectorAll('video').forEach(v => v.play().catch(() => {}));
  const now = () => { const h = location.hash.slice(1); return ids.includes(h) ? h : null; };
  let home = null;
  const back = () => { if (!home) return; const card = sheet.querySelector('.card'), cell = home; home = null; cell.prepend(card); play(card);
    cell.querySelector('.hit').focus({ preventScroll: true }); if (now()) history.replaceState(null, '', location.pathname + location.search); };
  const open = id => { if (home && home.dataset.mod === id) return; if (home) { const h = home; home = null; h.prepend(sheet.querySelector('.card')); play(h); }
    home = document.querySelector(`.cell[data-mod="${id}"]`); const card = home.querySelector('.card'); sheet.append(card);
    if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; play(card); };
  const route = () => { const id = now(); if (id) open(id); else if (sheet.open) sheet.close(); };
  document.querySelectorAll('.hit').forEach(a => a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, '', a.hash); route(); }));
  sheet.addEventListener('close', back);
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.close')) sheet.close(); });
  addEventListener('popstate', route); addEventListener('hashchange', route);
  document.querySelectorAll('.special-blackflash').forEach(c => { const art = c.querySelector('.bf-art'); if (art) c.querySelectorAll('h2 .bf-bolts').forEach(b => art.append(b.cloneNode(true))); });
  route();
})();
