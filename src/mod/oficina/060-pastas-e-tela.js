document.addEventListener('change', e => {
  if (e.target && e.target.id === 'tk-mp') filtraMonstrosDoToken();
});
document.addEventListener('dragstart', e => {
  const c = e.target.closest && e.target.closest('[data-ofid]');
  if (c && e.dataTransfer) {
    e.dataTransfer.setData('text/x-ofid', c.dataset.ofid);
    e.dataTransfer.effectAllowed = 'move';
    c.classList.add('arr');
  }
});
document.addEventListener('dragend', e => {
  document.querySelectorAll('[data-ofid].arr,.ofalvo').forEach(x => x.classList.remove('arr', 'ofalvo'));
});
document.addEventListener('dragover', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (z && e.dataTransfer && [...e.dataTransfer.types].includes('text/x-ofid')) {
    e.preventDefault();
    document.querySelectorAll('.ofalvo').forEach(x => x !== z && x.classList.remove('ofalvo'));
    z.classList.add('ofalvo');
  }
});
document.addEventListener('drop', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (!z || !e.dataTransfer) return;
  const id = e.dataTransfer.getData('text/x-ofid');
  if (!id) return;
  e.preventDefault();
  moverParaPasta(id, z.dataset.ofdrop);
  renderOficina();
});
