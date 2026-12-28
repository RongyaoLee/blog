(() => {
  const el = id => document.getElementById('inn-' + id);
  const read = id => Number(el(id).value);
  function calculate() {
    const film = read('film'), speed = read('speed'), notes = read('notes');
    const play = film / speed, extra = film * notes / 60;
    const format = mins => Math.round(mins * 10) / 10 + ' 分钟';
    el('length').textContent = format(film);
    el('rate').textContent = speed + '×';
    el('buffer').textContent = format(notes);
    el('estimate').textContent = '约 ' + format(play + extra);
    el('breakdown').textContent = '播放 ' + format(play) + '  +  笔记 ' + format(extra);
    el('split').style.width = (100 * play / (play + extra)) + '%';
  }
  for (const id of ['film','speed','notes']) el(id).addEventListener('input',calculate);
  calculate();
})();
