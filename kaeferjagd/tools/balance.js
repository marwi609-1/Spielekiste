/*  Balancing-Skript für Käferjagd.
    Spielt mit dem eingebauten Autopiloten komplette Partien (3 Leben)
    im Headless-Browser und wertet pro Level aus, wie oft er stirbt und
    wie lange ein Level dauert.

    Aufruf:  node kaeferjagd/tools/balance.js [Partien=10] [maxLevel=12]
    Benötigt: Playwright mit Chromium (require('playwright')).          */
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const games = +(process.argv[2] || 10);
  const maxLevel = +(process.argv[3] || 12);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('Seitenfehler:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));

  const res = await page.evaluate(([games, maxLevel]) => {
    const { game } = window.__kaeferjagd;
    const perLevel = {};
    const finals = [];
    const lv = L => (perLevel[L] = perLevel[L] || { tries: 0, deaths: 0, clears: 0, seconds: 0, bugsEaten: 0 });
    for (let g = 0; g < games; g++) {
      game.autopilot = true;
      game.newGame();
      let frames = 0, levelFrames = 0;
      lv(1).tries++;
      while (game.state !== 'title' && game.level <= maxLevel && frames < 60 * 60 * 30) {
        const st = game.state, L = game.level, before = game.bugs.filter(b => b.state === 'eaten').length;
        game.update(1 / 60);
        frames++;
        if (st === 'play') levelFrames++;
        if (st === 'play' && game.state === 'dying') lv(L).deaths++;
        const after = game.bugs.filter(b => b.state === 'eaten').length;
        if (after > before) lv(L).bugsEaten += after - before;
        if (st === 'levelclear' && game.level > L) {
          lv(L).clears++; lv(L).seconds += levelFrames / 60; levelFrames = 0;
          if (game.level <= maxLevel) lv(game.level).tries++;
        }
        if (game.state === 'intermission') game.startLevel(false);   // Zwischenszenen überspringen
        if (game.state === 'gameover') { finals.push({ level: game.level, score: game.score }); game.toTitle(); }
      }
      if (game.state !== 'title') finals.push({ level: game.level, score: game.score, capped: true });
    }
    game.autopilot = false;
    game.toTitle();
    return { perLevel, finals };
  }, [games, maxLevel]);

  console.log('Level | Versuche | Tode | Geschafft | Tode/Versuch | Ø Sek. | Käfer gefr./Versuch');
  for (const [L, s] of Object.entries(res.perLevel)) {
    console.log([L.padStart(5), String(s.tries).padStart(8), String(s.deaths).padStart(4), String(s.clears).padStart(9),
      (s.deaths / s.tries).toFixed(2).padStart(12), (s.clears ? s.seconds / s.clears : 0).toFixed(0).padStart(6),
      (s.bugsEaten / s.tries).toFixed(1).padStart(19)].join(' | '));
  }
  const lvls = res.finals.map(f => f.level);
  console.log('\nEndlevel je Partie:', lvls.join(', '));
  console.log('Ø Punkte:', Math.round(res.finals.reduce((a, f) => a + f.score, 0) / res.finals.length));
  await browser.close();
})();
