/*  Rauchtest für Käferjagd (Playwright + Chromium):
    – Zufallssteuerung auf allen drei Labyrinthen: Figuren bleiben auf dem Raster, nie in Wänden
    – Ecken abschneiden, Autopilot-Läufe, alle Zwischenszenen, Demo-Start
    Aufruf: node kaeferjagd/tools/smoke-test.js  → Exit-Code 1 bei Fehlern */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 520, height: 680 } });
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await pg.waitForTimeout(300);
  const r = await pg.evaluate(() => {
    const K = window.__kaeferjagd, { game, DIR } = K;
    const out = { problems: [] };
    const center = v => Math.abs((v - 0.5) - Math.round(v - 0.5)) < 1e-6;
    const offc = v => Math.abs((v - 0.5) - Math.round(v - 0.5));
    // 1) Zufallseingaben auf allen Labyrinthen
    for (const L of [1, 3, 6]) {
      game.newGame(); game.level = L; game.startLevel(false);
      const dirs = [DIR.UP, DIR.LEFT, DIR.DOWN, DIR.RIGHT];
      for (let i = 0; i < 60 * 120; i++) {
        if (i % 17 === 0) game.player.want = dirs[Math.floor(Math.random() * 4)];
        if (game.state === 'gameover' || game.state === 'title') { game.lives = 3; game.level = L; game.startLevel(false); }
        game.update(1 / 60);
        for (const bg of game.bugs) if (bg.state === 'active' || bg.state === 'eaten') {
          if (!center(bg.x) && !center(bg.y)) out.problems.push('bug offgrid ' + L);
          const t = K.maze()[Math.floor(bg.y)][((Math.floor(bg.x) % 28) + 28) % 28];
          if (t === '#') out.problems.push('bug wall ' + L);
        }
        const p = game.player;
        if (Math.min(offc(p.x), offc(p.y)) > 0.41) out.problems.push('player off ' + L + ' ' + p.x + ',' + p.y);
        const pt = K.maze()[Math.floor(p.y)][((Math.floor(p.x) % 28) + 28) % 28];
        if (pt === '#') out.problems.push('player wall ' + L);
        if (out.problems.length > 5) return out;
      }
    }
    // 2) Cornering: Mampfi läuft nach links auf Zeile 20 (Labyrinth A), kurz vor Spalte 12 "hoch"
    game.newGame(); game.level = 1; game.startLevel(false); game.enter('play');
    game.bugs.forEach(b => { b.state = 'nest'; b.x = b.home.x; b.y = b.home.y; });
    const p = game.player; p.x = 12.85; p.y = 20.5; p.dir = DIR.LEFT; p.want = DIR.DOWN;
    game.update(1/60);
    out.corner = { dir: p.dir.name, x: +p.x.toFixed(3), y: +p.y.toFixed(3) };
    for (let i = 0; i < 10; i++) game.update(1/60);
    out.cornerAfter = { x: +p.x.toFixed(3), y: +p.y.toFixed(3) };
    // 3) Autopilot-Läufe
    out.auto = [];
    for (const L of [1, 3, 6]) {
      game.autopilot = true; game.newGame(); game.level = L; game.lives = 1; game.startLevel(false);
      let t = 0;
      while (t < 60 * 240 && game.state !== 'gameover' && game.state !== 'title' && game.level === L) { game.update(1/60); t++; }
      out.auto.push({ L, cleared: game.level > L, sec: Math.round(t / 60), left: game.dotsLeft, score: game.score });
    }
    game.autopilot = false;
    // 4) Zwischenszenen durchlaufen
    for (const s of [0, 1, 2]) { game.scene = s; game.enter('intermission', 0); for (let i = 0; i < 60 * 9; i++) game.update(1/60); out['scene' + s] = game.state; }
    // 5) Demo startet nach 12 s auf dem Titel
    game.toTitle(); for (let i = 0; i < 60 * 13; i++) game.update(1/60);
    out.demo = { demo: game.demo, state: game.state };
    return out;
  });
  console.log(JSON.stringify(r));
  console.log('Seitenfehler:', errs.length ? errs : 'keine');
  await b.close();
  const ok = !errs.length && !r.problems.length && r.corner.dir === 'down' && r.demo.demo;
  console.log(ok ? 'OK' : 'FEHLGESCHLAGEN');
  process.exit(ok ? 0 : 1);
})();
