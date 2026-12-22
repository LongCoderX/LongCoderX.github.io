/* PIXEL RUNNER — 2D 横屏像素跑酷
 * 主角：LongCoderX 头像里的橘龙（橙身 / 奶油口鼻 / 深蓝角 / 青绿上衣）
 * 玩法：SPACE / ↑ / W / 点击 跳跃（可二段跳）；躲障碍、刷金币；3 颗心
 */
(function () {
  'use strict';

  var canvas = document.getElementById('runner');
  if (!canvas) return;
  var g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;

  var W = canvas.width, H = canvas.height;      // 320 x 120
  var GROUND = 96;                               // 地面线
  var PX = { k: '#241a12', o: '#e8933f', O: '#f7bd6b', c: '#f7e7c6', h: '#2b3a55', H: '#4a6488', g: '#c8ccdb', E: '#ffffff', t: '#4a7c74', T: '#6ba096' };
  var GOLD = '#ffcd75', GREEN = '#38b764', BLUE = '#41a6f6', RED = '#b13e53', INK = '#1a1c2c', DIM = '#262b44';

  /* ---------- 龙：32x24 像素（由几何图元生成，含描边） ---------- */
  var ROWS = {"0":[[14,14,"K"],[15,16,"h"],[17,18,"K"],[25,25,"K"],[26,26,"h"],[27,27,"K"]],"1":[[14,14,"K"],[15,15,"h"],[16,18,"H"],[19,19,"K"],[23,24,"K"],[25,26,"h"],[27,27,"K"]],"2":[[15,16,"K"],[17,19,"H"],[20,22,"K"],[23,25,"h"],[26,26,"K"]],"3":[[17,17,"K"],[18,18,"h"],[19,20,"H"],[21,22,"o"],[23,24,"h"],[25,25,"o"],[26,26,"K"]],"4":[[17,17,"K"],[18,20,"h"],[21,22,"o"],[23,24,"h"],[25,26,"o"],[27,27,"K"]],"5":[[16,16,"K"],[17,19,"o"],[20,20,"h"],[21,22,"o"],[23,23,"h"],[24,27,"o"],[28,28,"K"]],"6":[[16,16,"K"],[17,19,"g"],[20,20,"o"],[21,22,"g"],[23,27,"o"],[28,28,"K"]],"7":[[16,16,"K"],[17,19,"o"],[20,20,"g"],[21,22,"E"],[23,23,"g"],[24,27,"o"],[28,28,"K"]],"8":[[16,16,"K"],[17,19,"o"],[20,20,"g"],[21,21,"E"],[22,22,"K"],[23,23,"E"],[24,27,"o"],[28,28,"c"],[29,29,"K"]],"9":[[17,17,"K"],[18,19,"o"],[20,20,"g"],[21,21,"E"],[22,22,"K"],[23,23,"g"],[24,26,"o"],[27,28,"c"],[29,29,"K"]],"10":[[10,14,"K"],[17,17,"K"],[18,20,"o"],[21,22,"g"],[23,25,"c"],[26,28,"K"]],"11":[[0,0,"K"],[8,9,"K"],[10,14,"o"],[15,18,"K"],[19,21,"o"],[22,25,"c"],[26,27,"K"]],"12":[[0,0,"c"],[1,3,"K"],[6,7,"K"],[8,21,"o"],[22,25,"K"]],"13":[[0,0,"K"],[1,1,"c"],[2,3,"O"],[4,5,"K"],[6,21,"o"],[22,22,"K"]],"14":[[0,0,"K"],[1,1,"o"],[2,5,"O"],[6,20,"o"],[21,21,"K"]],"15":[[1,1,"K"],[2,3,"o"],[4,5,"O"],[6,19,"o"],[20,20,"K"]],"16":[[1,1,"K"],[2,18,"o"],[19,19,"K"]],"17":[[2,3,"K"],[4,17,"o"],[18,18,"c"],[19,19,"K"]],"18":[[4,5,"K"],[6,6,"o"],[7,7,"O"],[8,15,"o"],[16,17,"c"],[18,18,"K"]],"19":[[5,5,"K"],[6,8,"o"],[9,14,"K"],[15,16,"o"],[17,17,"K"]],"20":[[6,6,"K"],[7,8,"o"],[9,9,"K"],[14,14,"K"],[15,16,"o"],[17,17,"K"]],"21":[[6,6,"K"],[7,8,"o"],[9,9,"K"],[14,14,"K"],[15,16,"o"],[17,17,"K"]],"22":[[6,6,"K"],[7,7,"o"],[8,8,"K"],[15,15,"K"],[16,16,"o"],[17,17,"K"]],"23":[[6,6,"K"],[7,7,"o"],[8,8,"K"],[15,15,"K"],[16,16,"o"],[17,17,"K"]]};
  var SW = 32, SH = 24;
  var LEG_TOP = 19;

  // 只把躯干烘成离屏画布，腿在每帧单独画，才能跑动/收腿
  var sprite = (function () {
    var c = document.createElement('canvas');
    c.width = SW; c.height = SH;
    var s = c.getContext('2d');
    Object.keys(ROWS).forEach(function (y) {
      if (+y >= LEG_TOP) return;
      ROWS[y].forEach(function (run) {
        s.fillStyle = PX[run[2]];
        for (var x = run[0]; x <= run[1]; x++) s.fillRect(x, +y, 1, 1);
      });
    });
    return c;
  })();

  /* ---------- 3x5 像素数字（自己画，避免 canvas 文字模糊） ---------- */
  var DIGITS = {
    '0': ['111', '101', '101', '101', '111'],
    '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'],
    '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'],
    '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'],
    '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'],
    '9': ['111', '101', '111', '001', '111']
  };
  function drawNum(str, x, y, color) {
    g.fillStyle = color;
    for (var i = 0; i < str.length; i++) {
      var d = DIGITS[str[i]];
      if (!d) { x += 4; continue; }
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 3; c++) {
          if (d[r][c] === '1') g.fillRect(x + c, y + r, 1, 1);
        }
      }
      x += 4;
    }
  }
  function heart(x, y, full) {
    var rows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < 7; c++) {
        if (rows[r][c] === '1') {
          g.fillStyle = full ? RED : DIM;
          g.fillRect(x + c, y + r, 1, 1);
        }
      }
    }
  }

  /* ---------- 状态 ---------- */
  var S = { IDLE: 0, RUN: 1, OVER: 2 };
  var state = S.IDLE;
  var dino, obstacles, coins, parts, stars, hills, tick, speed, spawnIn, coinIn, score, coinCount, hp, invuln, shake;
  var best = +(localStorage.getItem('lcx-runner-best') || 0);

  function reset() {
    dino = { x: 40, y: GROUND - SH, vy: 0, onGround: true, jumps: 0, phase: 0, dead: false };
    obstacles = []; coins = []; parts = [];
    stars = []; hills = [];
    for (var i = 0; i < 26; i++) stars.push({ x: Math.random() * W, y: Math.random() * 60 + 4, p: Math.random() < 0.5 ? GOLD : BLUE, s: Math.random() < 0.3 ? 2 : 1 });
    for (var j = 0; j < 5; j++) hills.push({ x: j * 80 + Math.random() * 30, h: 12 + Math.random() * 16, w: 22 + Math.random() * 24 });
    tick = 0; speed = 1.7; spawnIn = 70; coinIn = 40;
    score = 0; coinCount = 0; hp = 3; invuln = 0; shake = 0;
  }
  reset();

  /* ---------- 输入 ---------- */
  function jump() {
    if (state === S.IDLE) { state = S.RUN; hideOverlay(); reset(); return; }
    if (state === S.OVER) { state = S.RUN; hideOverlay(); reset(); return; }
    if (dino.jumps < 2) {
      dino.vy = dino.jumps === 0 ? -3.5 : -3.0;
      dino.jumps++;
      dino.onGround = false;
      for (var i = 0; i < 4; i++) parts.push({ x: dino.x + 8, y: dino.y + SH, vx: (Math.random() - 0.5) * 1.2, vy: Math.random() * 0.6, life: 14, c: DIM });
    }
  }
  var overlay = document.getElementById('overlay');
  function hideOverlay() { if (overlay) overlay.classList.add('is-hidden'); }
  function showOverlay(html) {
    if (!overlay) return;
    overlay.innerHTML = html;
    overlay.classList.remove('is-hidden');
    var b = overlay.querySelector('#startBtn');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); jump(); });
  }

  window.addEventListener('keydown', function (e) {
    if ([' ', 'Spacebar', 'ArrowUp', 'w', 'W'].indexOf(e.key) >= 0) {
      e.preventDefault();
      jump();
    }
  }, { passive: false });

  var wrap = canvas.parentNode;
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target.id === 'startBtn') return;
    e.preventDefault();
    jump();
  });

  /* ---------- 生成物 ---------- */
  function spawnObstacle() {
    var r = Math.random();
    if (r < 0.45) obstacles.push({ type: 'block', x: W + 8, y: GROUND - 12, w: 8, h: 12 });
    else if (r < 0.78) obstacles.push({ type: 'spike', x: W + 8, y: GROUND - 8, w: 9, h: 8 });
    else obstacles.push({ type: 'flyer', x: W + 8, y: GROUND - 26, w: 11, h: 8, ph: Math.random() * 6 });
  }
  function spawnCoins() {
    var n = 3 + Math.floor(Math.random() * 3);
    var baseY = GROUND - 22 - Math.random() * 20;
    var arc = Math.random() < 0.5;
    for (var i = 0; i < n; i++) {
      coins.push({
        x: W + 10 + i * 12,
        y: arc ? baseY - Math.sin((i / (n - 1)) * Math.PI) * 16 : baseY,
        got: false, ph: i * 0.6
      });
    }
  }

  /* ---------- 更新 ---------- */
  function update() {
    tick++;
    if (state === S.RUN) {
      speed = Math.min(4.2, 1.7 + tick * 0.0007);
      score += speed * 0.1;
      spawnIn--; coinIn--;
      if (spawnIn <= 0) { spawnObstacle(); spawnIn = Math.max(38, 92 - speed * 12) + Math.random() * 36; }
      if (coinIn <= 0) { spawnCoins(); coinIn = 90 + Math.random() * 90; }
    }
    if (state === S.IDLE) { dino.phase += 0.16; }

    // 龙
    if (state === S.RUN) {
      dino.vy += 0.19;
      dino.y += dino.vy;
      if (dino.y >= GROUND - SH) {
        dino.y = GROUND - SH;
        dino.vy = 0;
        if (!dino.onGround) {
          for (var i = 0; i < 4; i++) parts.push({ x: dino.x + 6 + i * 2, y: GROUND - 1, vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 0.8, life: 12, c: DIM });
        }
        dino.onGround = true;
        dino.jumps = 0;
      }
      dino.phase += dino.onGround ? speed * 0.28 : 0.1;
    }
    if (invuln > 0) invuln--;
    if (shake > 0) shake--;

    var sp = state === S.RUN ? speed : 0.9;

    // 障碍
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var o = obstacles[i];
      o.x -= sp;
      if (o.type === 'flyer') o.ph += 0.08;
      if (o.x + o.w < -4) { obstacles.splice(i, 1); continue; }
      if (state === S.RUN && invuln === 0 && hit(o, dino)) {
        hp--; invuln = 80; shake = 10;
        for (var p = 0; p < 10; p++) parts.push({ x: dino.x + 10, y: dino.y + 8, vx: (Math.random() - 0.5) * 2.4, vy: (Math.random() - 0.9) * 2, life: 20, c: RED });
        if (hp <= 0) gameOver();
        else obstacles.splice(i, 1);
      }
    }
    // 金币
    for (var j = coins.length - 1; j >= 0; j--) {
      var c = coins[j];
      c.x -= sp; c.ph += 0.12;
      if (c.x + 6 < -4) { coins.splice(j, 1); continue; }
      if (state === S.RUN && Math.abs(c.x - (dino.x + 6)) < 12 && Math.abs(c.y - (dino.y + 6)) < 14) {
        coins.splice(j, 1);
        coinCount++;
        for (var q = 0; q < 5; q++) parts.push({ x: c.x + 3, y: c.y + 3, vx: (Math.random() - 0.5) * 1.8, vy: -Math.random() * 1.4, life: 16, c: GOLD });
      }
    }
    // 粒子
    for (var k = parts.length - 1; k >= 0; k--) {
      var t = parts[k];
      t.x += t.vx; t.y += t.vy; t.vy += 0.08; t.life--;
      if (t.life <= 0) parts.splice(k, 1);
    }
    // 背景
    stars.forEach(function (s) { s.x -= sp * (s.s === 2 ? 0.25 : 0.12); if (s.x < -2) { s.x = W + 2; s.y = Math.random() * 60 + 4; } });
    hills.forEach(function (h) { h.x -= sp * 0.24; if (h.x + h.w < -4) { h.x = W + Math.random() * 40; h.h = 12 + Math.random() * 16; h.w = 22 + Math.random() * 24; } });
  }

  function hit(o, d) {
    var dx = d.x + 5, dy = d.y + 4, dw = 21, dh = 19;
    return dx < o.x + o.w - 1 && dx + dw > o.x + 1 && dy < o.y + o.h - 1 && dy + dh > o.y + 1;
  }

  function gameOver() {
    state = S.OVER;
    dino.dead = true;
    var total = Math.floor(score) + coinCount * 10;
    if (total > best) { best = total; localStorage.setItem('lcx-runner-best', String(best)); }
    showOverlay(
      '<p class="game__title game__title--over">GAME OVER</p>' +
      '<p class="game__hint">得分 ' + total + ' · 金币 ' + coinCount + ' · 最佳 ' + best + '</p>' +
      '<button class="nes-btn is-error" id="startBtn">RETRY</button>'
    );
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    g.save();
    if (shake > 0) g.translate((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);

    // 夜空
    g.fillStyle = '#0d0f18'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#12141f'; g.fillRect(0, 0, W, GROUND);
    stars.forEach(function (s) { g.fillStyle = s.p; g.fillRect(s.x | 0, s.y | 0, s.s, s.s); });

    // 月亮（像素弯月：整圆挖圆）
    (function () {
      var cx = 262, cy = 22, r = 9, x, y, half;
      g.fillStyle = '#f4f4f4';
      for (y = -r; y <= r; y++) { half = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(cx - half, cy + y, half * 2, 1); }
      g.fillStyle = '#12141f';
      for (y = -r; y <= r; y++) { half = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(cx - half + 5, cy + y - 2, half * 2, 1); }
      g.fillStyle = '#d9dce8'; g.fillRect(cx - 5, cy - 3, 3, 2); g.fillRect(cx - 7, cy + 3, 2, 2);
    })();

    // 远山
    hills.forEach(function (h) {
      g.fillStyle = '#1a1c2c';
      for (var i = 0; i < h.w; i++) {
        var hh = Math.round(h.h * (1 - Math.abs(i - h.w / 2) / (h.w / 2)));
        g.fillRect((h.x + i) | 0, GROUND - hh - 14, 1, hh + 14);
      }
    });

    // 地面
    g.fillStyle = DIM; g.fillRect(0, GROUND, W, H - GROUND);
    g.fillStyle = GREEN; g.fillRect(0, GROUND, W, 2);
    g.fillStyle = '#1f2438'; g.fillRect(0, GROUND + 2, W, H - GROUND - 2);
    g.fillStyle = INK;
    var off = (tick * (state === S.RUN ? speed : 0.9)) % 40;
    for (var x = -40; x < W + 40; x += 40) {
      g.fillRect(x - off, GROUND + 6, 22, 2);
      g.fillRect(x - off + 8, GROUND + 12, 10, 1);
    }
    g.fillStyle = '#38b764'; g.fillRect(0, GROUND + 2, W, 1);

    // 金币
    coins.forEach(function (c) {
      var wob = Math.abs(Math.cos(c.ph));
      var w = Math.max(2, Math.round(6 * wob));
      g.fillStyle = GOLD;
      g.fillRect((c.x + (6 - w) / 2) | 0, c.y | 0, w, 6);
      if (w > 3) { g.fillStyle = '#fff3cf'; g.fillRect((c.x + (6 - w) / 2) | 0, (c.y + 1) | 0, 1, 4); }
    });

    // 障碍
    obstacles.forEach(function (o) {
      if (o.type === 'block') {
        g.fillStyle = INK; g.fillRect(o.x, o.y, o.w, o.h);
        g.fillStyle = RED; g.fillRect(o.x, o.y, o.w, 3);
        g.fillStyle = '#8b93b0'; g.fillRect(o.x + 2, o.y + 5, 1, 3); g.fillRect(o.x + 5, o.y + 5, 1, 3);
      } else if (o.type === 'spike') {
        g.fillStyle = INK;
        for (var r = 0; r < 8; r++) {
          var half = Math.round((r / 8) * (o.w / 2));
          g.fillRect((o.x + o.w / 2 - half) | 0, o.y + r, Math.max(1, half * 2), 1);
        }
        g.fillStyle = BLUE; g.fillRect((o.x + o.w / 2) | 0, o.y + 1, 1, 5);
      } else {
        var y = o.y + Math.round(Math.sin(o.ph) * 2);
        g.fillStyle = INK; g.fillRect(o.x, y, o.w, o.h);
        g.fillStyle = GOLD; g.fillRect(o.x + 1, y + 1, o.w - 2, 2);
        g.fillStyle = GOLD; g.fillRect(o.x + 3, y + 5, 1, 2); g.fillRect(o.x + 7, y + 5, 1, 2);
      }
    });

    // 龙
    var blink = invuln > 0 && Math.floor(invuln / 4) % 2 === 0;
    if (!blink) {
      var dx = dino.x | 0, dy = dino.y | 0;
      g.drawImage(sprite, dx, dy);
      // 腿：地面上交替，空中收起来
      var bob = dino.onGround && state === S.RUN ? (Math.sin(dino.phase * 2) > 0 ? 0 : -0) : 0;
      var legA, legB;
      if (dino.onGround) {
        var ph = Math.sin(dino.phase);
        legA = ph > 0 ? 0 : -2;
        legB = ph > 0 ? -2 : 0;
      } else { legA = -3; legB = -4; }
      // 后腿 / 前腿
      g.fillStyle = PX.o;
      g.fillRect(dx + 6, dy + 19 + legA, 3, 4);
      g.fillRect(dx + 14, dy + 19 + legB, 3, 4);
      g.fillStyle = PX.k;
      g.fillRect(dx + 5, dy + 23 + legA, 5, 1);
      g.fillRect(dx + 13, dy + 23 + legB, 5, 1);
      g.fillStyle = PX.O;
      g.fillRect(dx + 6, dy + 19 + legA, 1, 3);
      g.fillRect(dx + 14, dy + 19 + legB, 1, 3);

      // 空中喷火小火花
      if (!dino.onGround && state === S.RUN) {
        g.fillStyle = GOLD; g.fillRect(dx - 3, dy + 9, 3, 1);
        g.fillStyle = RED; g.fillRect(dx - 6, dy + 10, 3, 1);
      }
    }

    // 粒子
    parts.forEach(function (p) { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y | 0, 1, 1); });

    // HUD
    // 金币图标（带内圈，读得出是硬币）
    g.fillStyle = GOLD; g.fillRect(6, 6, 7, 7);
    g.fillStyle = INK; g.fillRect(7, 7, 5, 5);
    g.fillStyle = GOLD; g.fillRect(8, 8, 3, 3);
    g.fillStyle = '#fff3cf'; g.fillRect(8, 8, 1, 3);
    drawNum(String(coinCount), 16, 7, GOLD);
    g.fillStyle = GOLD;
    var starPix = ['00100', '01110', '11111', '01110', '01010'];
    for (var sr = 0; sr < 5; sr++) for (var sc = 0; sc < 5; sc++) if (starPix[sr][sc] === '1') g.fillRect(44 + sc, 7 + sr, 1, 1);
    drawNum(String(Math.floor(score)), 54, 7, '#8b93b0');
    for (var i = 0; i < 3; i++) heart(W - 30 + i * 9, 6, i < hp);

    g.restore();
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // 首屏提示（#play 直接开跑，供 README 横幅链接直达）
  var auto = /play/.test(location.hash);
  if (auto) {
    state = S.RUN;
    hideOverlay();
    reset();
  } else {
    showOverlay(
      '<p class="game__title">PIXEL RUNNER</p>' +
      '<p class="game__hint">SPACE / ↑ / 点击 = 跳跃（可二段跳）</p>' +
      '<button class="nes-btn is-warning" id="startBtn">PRESS START</button>'
    );
  }
  requestAnimationFrame(loop);
})();
