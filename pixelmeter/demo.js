(() => {
  'use strict';
  const stage = document.getElementById('pm-demo');
  if (!stage) return;
  const moods = [...stage.querySelectorAll('[data-mood]')];
  const actors = [...stage.querySelectorAll('[data-mate]')];
  const line = stage.querySelector('[role="status"]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = ['0CCCCDDDDDDDEEEEEEEEEFFFF100','00668888888888888888888FF100',
    '0AAAABBBBBBAABBBBBBBAA99FF10','002233222233222233222233FF00',
    '0017777777777001777777FFF100','01AA99999999911999999999FF00'];
  const replies = [
    ['龙鳞，发光！','龙心送给你','飞高一点！','翅膀也在挥','悄悄眨一下','嗷呜，赢啦！'],
    ['送你一颗星','猫爪比心！','跳上月亮！','喵，在这儿','猜我眨哪只','喵，太棒啦！'],
    ['水花来啦！','一颗海洋心','跃出水面！','欢迎登船！','嘘，摸会儿鱼','浪花鼓掌啦']
  ];
  const examples = [
    {values:['82%', '76%', '¥68.00'], pose:0, tip:'点点任意角色，试试它的专属动作。'},
    {values:['12%', '8%', '¥4.50'], pose:4, tip:'余量偏低，小家伙有点担心。'},
    {values:['0%', '0%', '¥0.00'], pose:5, tip:'余量用完了，先打个盹。点一下还能叫醒它。'}
  ];
  let active = 0;
  const friends = actors.map((btn, i) => {
    const sprite = btn.querySelector('.pm-sprite');
    const value = btn.querySelector('b');
    let next = 0, timer;
    function draw(n) {
      sprite.style.backgroundPosition = ((n % 4) * 100/3) + '% ' + (Math.floor(n / 4) * 100/3) + '%';
      sprite.style.transform = n === 11 && !reduced.matches ? 'translateY(-9%)' : '';
    }
    function settle() {
      clearTimeout(timer);
      draw(examples[active].pose);
      value.textContent = examples[active].values[i];
      btn.setAttribute('aria-label', btn.dataset.mate + ' ' + value.textContent + '，点击互动');
    }
    btn.addEventListener('click', () => {
      clearTimeout(timer);
      const seq = frames[next];
      line.textContent = btn.dataset.mate + ' · ' + replies[i][next];
      next = (next+1) % frames.length;
      if (reduced.matches) {
        draw(parseInt(seq[seq.includes('E') ? 14 : 7],16));
        timer = setTimeout(settle, 1700);
        return;
      }
      let k = 0;
      function tick() {
        if (k === seq.length) { settle(); return; }
        draw(parseInt(seq[k++],16));
        timer = setTimeout(tick, 100);
      }
      tick();
    });
    return settle;
  });
  function setMood(n) {
    active = n;
    friends.forEach(settle => settle());
    moods.forEach((m,i) => m.setAttribute('aria-pressed', String(i === n)));
    line.textContent = examples[n].tip;
  }
  moods.forEach((m,i) => m.addEventListener('click', () => setMood(i)));
  setMood(0);
  stage.hidden = false;
})();