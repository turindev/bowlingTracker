/*
 * The private shot tracker's pages, mounted by app.js at #/shots.
 *
 * Nothing here is linked from the public site. Games live in the encrypted
 * vault (vault.js); this file only draws them and edits them through
 * Vault.commit, so every shot is saved on the device the moment it is entered.
 */
(function () {
  'use strict';

  var el = UI.el;
  var S = window.Shots;
  var NEW = '__new';

  var ui = {
    root: null, parts: [], token: 0,
    draft: null,
    filters: { pattern: '', location: '', event: '', ball: '', period: 'all' },
    gameFilters: { pattern: '', location: '', event: '', ball: '', period: 'all' },   /* the games list keeps its own, apart from Stats */
    compareBy: 'ball', compareState: { key: 'games', dir: 'desc' },
    gamesState: { key: 'date', dir: 'desc' },
    editingBall: null, allLeaves: false, panel: null, game: null,
    status: '', syncing: false,
  };

  var vault = null;
  function getVault() {
    if (!vault) {
      vault = Vault.create({ storage: Vault.browserStorage(), keystore: Vault.browserKeystore() });
    }
    return vault;
  }

  /* ---------- small helpers ---------- */

  function now() { return new Date().toISOString(); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function uid(prefix) { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function pct(v) { return v == null ? '—' : Math.round(v * 100) + '%'; }
  function pct1(v) { return v == null ? '—' : (v * 100).toFixed(1) + '%'; }
  function plural(n, w, many) { return n + ' ' + (n === 1 ? w : many || w + 's'); }
  function nSeries(n) { return n + ' series'; }

  function library() { return getVault().library() || { balls: [], games: [] }; }
  /* The name printed on shared pictures. */
  function shareName() { var st = library().settings; return st && st.name ? st.name : ''; }
  function ballInfo(id) {
    var b = library().balls.filter(function (x) { return x.id === id; })[0];
    return { name: b ? b.name : '', image: b && b.image ? b.image : null };
  }
  /* Each ball's average over every finished game it was the main ball in (the same way the ball
     stats count a game), to print beside the ball on a shared scorecard. */
  function ballAverages() {
    var by = {};
    S.finished(allGames()).forEach(function (g) {
      var id = S.primaryBall(g);
      if (!id) return;
      var e = by[id] = by[id] || { pins: 0, games: 0 };
      e.pins += S.score(g).total;
      e.games++;
    });
    Object.keys(by).forEach(function (id) { by[id].average = by[id].pins / by[id].games; });
    return by;
  }
  function sharePanel(label, games, filename, kind) {
    var done = games.filter(function (g) { return g.status === 'done'; });
    return window.ShotsShare.panel({
      label: label, kind: kind, filename: filename, title: label,
      make: function () {
        var avgs = ballAverages();
        var withAverage = function (id) { var b = ballInfo(id), a = avgs[id]; return a ? Object.assign({}, b, { average: a.average, games: a.games }) : b; };
        return window.Cards.scorecard(done, { name: shareName(), ballInfo: withAverage, context: badgeCtx(), set: done.length > 1 ? S.setsOf(allGames(), { all: true }).filter(function (x) { return x.id === done[0].setId; })[0] : null });
      },
    });
  }
  function allGames() { return library().games.filter(function (g) { return !g.deleted; }); }
  function allBalls() { return library().balls.filter(function (b) { return !b.deleted; }); }
  function activeBalls() { return allBalls().filter(function (b) { return !b.retired; }); }
  function ballName(id) {
    var b = library().balls.filter(function (x) { return x.id === id; })[0];
    return b ? b.name : (id ? 'Unknown ball' : '—');
  }
  /* "Hammer \u2192 Storm" when the ball changed during the game. */
  function ballNames(game) {
    var ids = S.ballsInGame(game);
    return ids.length ? ids.map(ballName).join(' \u2192 ') : '\u2014';
  }

  /* The balls a game was bowled with, each with its picture. */
  function ballPics(game) {
    var ids = S.ballsInGame(game);
    if (!ids.length) return null;
    return el('div', { class: 'sh-ballpics' }, ids.map(function (id) {
      return el('span', { class: 'sh-ballrow' }, [thumb(id, 'md'), el('strong', { text: ballName(id) })]);
    }));
  }

  function gameById(id) { return allGames().filter(function (g) { return g.id === id; })[0] || null; }

  /* A ball's photo, or a plain disc with its initial until it has one. */
  function thumb(id, size) {
    var b = library().balls.filter(function (x) { return x.id === id; })[0];
    var cls = 'sh-thumb' + (size ? ' is-' + size : '');
    if (b && b.image) return el('img', { class: cls, src: b.image, alt: '' });
    return el('span', { class: cls + ' sh-thumb-empty', 'aria-hidden': 'true',
      text: b && b.name ? b.name.charAt(0).toUpperCase() : '' });
  }

  /* Shrinks a chosen photo to a small data URI. The photo is stored inside the
     encrypted library, so it is kept small: a stock image of a ball loses
     nothing at this size, and a transparent background stays transparent. */
  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type || '')) {
        return reject(new Error('That file is not an image.'));
      }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var best = null;
        [256, 192, 144].some(function (max) {
          var scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          var out = canvas.toDataURL('image/webp', 0.82);
          /* Safari cannot write webp and answers with a png instead. */
          if (out.indexOf('data:image/webp') !== 0) out = canvas.toDataURL('image/png');
          best = out;
          return out.length <= 90000;
        });
        URL.revokeObjectURL(url);
        resolve(best);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('This browser could not read that image. A JPEG, PNG or WebP works.'));
      };
      img.src = url;
    });
  }

  /* A photo chooser: value() is undefined if untouched, null if removed, or the new image. */
  function photoField(current) {
    var state = { value: undefined };
    var preview = el('div', { class: 'sh-photo' });
    var note = el('span', { class: 'sh-hint' });
    var input = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose a photo' });
    var remove = button('Remove photo', function () {
      state.value = null;
      input.value = '';
      show();
    });
    function show() {
      var src = state.value === undefined ? current : state.value;
      UI.clear(preview);
      preview.appendChild(src
        ? el('img', { class: 'sh-thumb is-big', src: src, alt: 'Ball photo' })
        : el('span', { class: 'sh-thumb is-big sh-thumb-empty', 'aria-hidden': 'true', text: '+' }));
      remove.hidden = !src;
    }
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      note.textContent = 'Preparing photo\u2026';
      shrinkImage(file).then(function (uri) {
        state.value = uri;
        note.textContent = '';
        show();
      }, function (e) { note.textContent = e.message; });
    });
    show();
    return {
      node: el('div', { class: 'sh-field' }, [
        el('span', { class: 'sh-label', text: 'Photo' }),
        el('div', { class: 'sh-photo-row' }, [preview, el('div', { class: 'sh-stack' }, [input, remove, note])]),
        el('span', { class: 'sh-hint', text: 'A stock image from the maker\u2019s website works well. Save it to your phone, then choose it here. It is kept inside your encrypted vault.' }),
      ]),
      value: function () { return state.value; },
    };
  }

  /* The ball spec inputs: weight, core, RG, differentials, coverstock, finish, layout. */
  function specFields(initial, nameInput) {
    initial = initial || {};
    function numInput(key, step, ph) {
      return el('input', { type: 'number', inputmode: 'decimal', step: String(step), min: '0', placeholder: ph || '', value: initial[key] != null ? String(initial[key]) : '' });
    }
    function textInput(key, ph) { return el('input', { type: 'text', placeholder: ph || '', value: initial[key] || '' }); }
    var ctl = {
      weight: numInput('weight', 1, '15'),
      core: el('select', null, [['', 'Not sure'], ['sym', 'Symmetric'], ['asym', 'Asymmetric']].map(function (o) { return el('option', { value: o[0], selected: (initial.core || '') === o[0] }, o[1]); })),
      coreName: textInput('coreName', 'e.g. Overload'),
      rg: numInput('rg', 0.001, '2.48'),
      diff: numInput('diff', 0.001, '0.050'),
      intDiff: numInput('intDiff', 0.001, '0.015'),
      coverstock: textInput('coverstock', 'e.g. Hybrid reactive'),
      finish: textInput('finish', 'e.g. 4000 Abralon'),
      layout: textInput('layout', 'e.g. 4 x 5 x 3'),
    };
    var msg = el('p', { class: 'sh-note', hidden: true });
    var fillBtn = button('Fill in factory specs', function () { set(window.BallSpecs.find(nameInput && nameInput.value)); }, null, { hidden: true });
    function set(specs) {
      if (!specs) return;
      Object.keys(ctl).forEach(function (k) { ctl[k].value = specs[k] != null ? String(specs[k]) : ''; });
      msg.textContent = 'Filled in with the 15 lb figures the maker publishes. Change anything that is different for your ball.';
      msg.hidden = false;
    }
    function refreshFill() {
      var found = nameInput ? window.BallSpecs.find(nameInput.value) : null;
      fillBtn.hidden = !found;
    }
    if (nameInput) { nameInput.addEventListener('input', refreshFill); refreshFill(); }
    return {
      node: el('details', { class: 'sh-details sh-inline sh-specform', open: window.BallSpecs.has(initial) ? '' : null }, [
        el('summary', { text: 'Ball specs (optional)' }),
        el('div', { class: 'sh-stack' }, [
          el('div', { class: 'sh-grid' }, [
            field('Weight (lb)', ctl.weight), field('Core', ctl.core), field('Core name', ctl.coreName),
            field('RG', ctl.rg, 'Radius of gyration, about 2.4 to 2.7.'), field('Differential', ctl.diff, 'Total, about 0.015 to 0.060.'),
            field('Intermediate diff', ctl.intDiff, 'Asymmetric cores only.'),
            field('Coverstock', ctl.coverstock), field('Factory finish', ctl.finish), field('Layout', ctl.layout),
          ]),
          el('div', { class: 'sh-actions' }, [fillBtn]),
          msg,
        ]),
      ]),
      value: function () {
        var raw = {};
        Object.keys(ctl).forEach(function (k) { raw[k] = ctl[k].value; });
        return window.BallSpecs.clean(raw);
      },
    };
  }

  function draw(children) {
    badgeMemo = null;
    UI.clear(ui.root);
    UI.append(ui.root, children.filter(Boolean));
  }

  function head(title, subtitle) {
    return el('div', { class: 'page-head' }, [
      el('h1', { text: title }),
      subtitle ? el('p', { text: subtitle }) : null,
    ]);
  }

  function subnav(active) {
    function link(key, href, text) {
      return el('a', { href: href, 'aria-current': active === key ? 'page' : null }, text);
    }
    return el('nav', { class: 'tabs', 'aria-label': 'Shot tracker sections' }, [
      link('glance', '#/shots', 'At a glance'),
      link('games', '#/shots/games', 'Games'),
      link('stats', '#/shots/stats', 'Stats'),
      link('arsenal', '#/shots/arsenal', 'Arsenal'),
      link('settings', '#/shots/settings', 'Settings'),
    ]);
  }

  function field(label, control, hint) {
    return el('label', { class: 'sh-field' }, [
      el('span', { class: 'sh-label', text: label }),
      control,
      hint ? el('span', { class: 'sh-hint', text: hint }) : null,
    ]);
  }

  function button(text, onclick, kind, attrs) {
    return el('button', Object.assign({
      type: 'button', class: 'sh-btn' + (kind ? ' is-' + kind : ''), onclick: onclick,
    }, attrs || {}), text);
  }

  function datalist(id, values) {
    return el('datalist', { id: id }, values.map(function (v) { return el('option', { value: v }); }));
  }

  function errorLine() { return el('p', { class: 'sh-error', role: 'alert', hidden: true }); }
  function showError(node, message) {
    node.textContent = message || '';
    node.hidden = !message;
  }

  /* Redraw the page where it is. The page is emptied and refilled, which would drop the reader
     back at the top after every chip, sort or toggle. Instead the card that was clicked is put
     back at the same height on the screen (the page can be shorter or longer afterwards, so
     the old scroll position alone is not enough), and failing that the old position is
     restored. Charts size themselves a moment after they are drawn, so it is done again on
     the next frame. */
  var anchor = null;
  var touchedAt = 0;                       /* when the reader last scrolled by hand */
  function cardKey(card) {
    var t = card.querySelector('.card-title');
    return t && t.firstElementChild ? t.firstElementChild.textContent : '';
  }
  document.addEventListener('click', function (e) {
    var card = e.target && e.target.closest && ui.root && ui.root.contains(e.target) ? e.target.closest('.card') : null;
    anchor = card ? { key: cardKey(card), top: card.getBoundingClientRect().top, at: Date.now() } : null;
  }, true);
  ['wheel', 'touchmove', 'keydown'].forEach(function (name) {
    document.addEventListener(name, function () { touchedAt = Date.now(); }, { passive: true, capture: true });
  });

  function rerender() {
    var y = window.pageYOffset || 0;
    var a = anchor && anchor.key && Date.now() - anchor.at < 2000 ? anchor : null;
    var started = Date.now();
    mount(ui.root, ui.parts);
    function restore() {
      if (touchedAt > started + 30) return;            /* they have moved on: leave them be */
      var target = null;
      if (a) {
        var cards = document.querySelectorAll('.card');
        for (var i = 0; i < cards.length; i++) if (cardKey(cards[i]) === a.key) { target = cards[i]; break; }
      }
      if (target) window.scrollTo(0, window.pageYOffset + target.getBoundingClientRect().top - a.top);
      else if (y) window.scrollTo(0, y);
    }
    restore();
    if (window.requestAnimationFrame) window.requestAnimationFrame(restore);
    setTimeout(restore, 120);                           /* charts finish sizing themselves about now */
    setTimeout(restore, 400);
  }

  /* ---------- entry point ---------- */

  function mount(root, parts) {
    ui.root = root;
    ui.parts = parts || [];
    var token = ++ui.token;
    var v = getVault();
    if (v.isUnlocked()) return route(token);

    draw([head('Shot tracker'), UI.card(null, null, el('p', { class: 'sh-note', text: 'Opening…' }))]);
    v.unlockRemembered().then(function (opened) {
      if (token !== ui.token) return;
      if (opened) { route(token); backgroundSync(); } else lockScreen(token);
    }, function () { if (token === ui.token) lockScreen(token); });
  }

  function route(token) {
    if (token !== ui.token) return;
    var p = ui.parts;
    var page = p[0] || 'glance';
    if (page !== 'tidy') ui.tidyDone = null;      /* the "fixed" message belongs to that visit */
    if (page === 'glance') return getGlance().glance();
    if (page === 'games') return gamesPage();
    if (page === 'new') return newGamePage(p[1]);
    if (page === 'series' || page === 'set') return setPage(p[1]);          /* 'set' keeps old links working */
    if (page === 'game') return gamePage(p[1], p.slice(2));
    if (page === 'stats') return statsPage();
    if (page === 'arsenal' || page === 'balls') return arsenalPage();
    if (page === 'settings') return settingsPage();
    if (page === 'import') return getImport().page();
    if (page === 'tidy') return tidyPage();
    draw([head('Not found'), UI.card(null, null, el('p', { class: 'sh-note' }, [
      'There is no such page. ', el('a', { href: '#/shots/games', text: 'Back to games' }), '.',
    ]))]);
  }

  var importer = null;
  function getImport() {
    if (!importer) {
      importer = window.ShotsImport.create({
        head: head, subnav: subnav, draw: draw, field: field, button: button, getVault: getVault,
        library: function () { return getVault().library() || { balls: [], games: [] }; },
        backgroundSync: backgroundSync, rerender: rerender, now: now, uid: uid,
      });
    }
    return importer;
  }

  /* Pull in changes from other devices and push this one's, quietly. */
  /* Pull in what other devices have saved (a ball added on the phone, say) and then run `done`. The page
     is not redrawn: whoever asked draws its own part again. A failed sync (offline) is simply skipped. */
  function pullThen(done) {
    var v = getVault();
    if (ui.syncing || !v.isUnlocked()) return;
    ui.syncing = true;
    v.sync().then(function () { ui.status = ''; }, function (e) { ui.status = e.message; }).then(function () {
      ui.syncing = false;
      done();
    });
  }

  function backgroundSync(report) {
    var v = getVault();
    if (ui.syncing || !v.isUnlocked()) return Promise.resolve();
    ui.syncing = true;
    return v.sync().then(function (r) {
      ui.status = '';
      ui.syncNote = report ? syncMessage(r) : '';
    }, function (e) {
      ui.status = e.message;
      ui.syncNote = report ? syncMessage(e.result) : '';
    }).then(function () {
      ui.syncing = false;
      var page = ui.parts[0] || 'glance';
      var open = page === 'game' && gameById(ui.parts[1]) && gameById(ui.parts[1]).status === 'open';
      if (!open && getVault().isUnlocked() && page !== 'settings') rerender();
    });
  }

  /* ---------- lock screen ---------- */

  function lockScreen(token) {
    var v = getVault();
    draw([head('Shot tracker', 'Private'), UI.card(null, null, el('p', { class: 'sh-note', text: 'Looking for your vault…' }))]);
    v.probe().then(function (found) {
      if (token !== ui.token) return;
      var mode = found.remote || found.local ? 'unlock' : (found.reachable ? 'setup' : 'offline');
      draw([head('Shot tracker', 'Private'), mode === 'setup' ? setupCard() : mode === 'offline' ? offlineCard() : unlockCard(found)]);
    }, function (e) {
      if (token !== ui.token) return;
      draw([head('Shot tracker', 'Private'), UI.card(null, null, el('p', { class: 'sh-error', text: e.message }))]);
    });
  }

  function offlineCard() {
    return UI.card('No connection', null, el('div', { class: 'card-body' }, [
      el('p', { class: 'sh-note', text: 'This device has no saved copy of your vault yet, and GitHub cannot be reached. Try again with a connection.' }),
      button('Try again', rerender, 'primary'),
    ]));
  }

  function unlockCard(found) {
    var pass = el('input', { type: 'password', autocomplete: 'current-password', autocapitalize: 'off', required: true });
    var remember = el('input', { type: 'checkbox', checked: true });
    var err = errorLine();
    var go = el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Unlock' });
    var form = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        showError(err, '');
        go.disabled = true;
        go.textContent = 'Unlocking…';
        getVault().unlock(pass.value).then(function () {
          return remember.checked ? getVault().remember(30) : getVault().forget();
        }).then(function () {
          pass.value = '';
          route(ui.token);
          backgroundSync();
        }).catch(function (ex) {
          go.disabled = false;
          go.textContent = 'Unlock';
          showError(err, ex.message);
        });
      },
    }, [
      field('Passphrase', pass),
      el('label', { class: 'sh-check' }, [remember, el('span', { text: 'Stay unlocked on this device for 30 days' })]),
      err, go,
    ]);
    var where = found.remote ? 'Your encrypted vault is on GitHub.' : 'Using the copy saved on this device.';
    return UI.card('Unlock', null, el('div', { class: 'card-body' }, [
      el('p', { class: 'sh-note', text: where + ' Only your passphrase can open it.' }), form,
    ]));
  }

  function setupCard() {
    var one = el('input', { type: 'password', autocomplete: 'new-password', autocapitalize: 'off', required: true, minlength: Vault.MIN_PASSPHRASE });
    var two = el('input', { type: 'password', autocomplete: 'new-password', autocapitalize: 'off', required: true });
    var err = errorLine();
    var go = el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Create my vault' });
    var form = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        showError(err, '');
        if (one.value !== two.value) return showError(err, 'The two passphrases do not match.');
        go.disabled = true;
        go.textContent = 'Creating…';
        getVault().setup(one.value).then(function () {
          return getVault().remember(30);
        }).then(function () {
          one.value = two.value = '';
          location.hash = '#/shots/settings';
          rerender();
        }).catch(function (ex) {
          go.disabled = false;
          go.textContent = 'Create my vault';
          showError(err, ex.message);
        });
      },
    }, [
      field('Choose a passphrase', one, 'At least ' + Vault.MIN_PASSPHRASE + ' characters. Four unrelated words works well. There is no reset: if it is lost, the data cannot be recovered.'),
      field('Type it again', two),
      err, go,
    ]);
    return UI.card('Set up your private shot tracker', null, el('div', { class: 'card-body' }, [
      el('p', { class: 'sh-note', text: 'Your shots are encrypted on this device with your passphrase before anything is stored. The site is public, but the data it holds is unreadable without the passphrase.' }),
      form,
    ]));
  }

  /* ---------- games ---------- */

  /* What a sync just did, in words: what came in, what went out, and what this device now holds. */
  function syncMessage(r) {
    if (!r || !r.pulled) return '';
    var got = [r.pulled.games ? plural(r.pulled.games, 'game') : null, r.pulled.balls ? plural(r.pulled.balls, 'ball') : null].filter(Boolean);
    return (got.length ? 'Got ' + got.join(' and ') + ' from your other devices.' : 'Nothing new from your other devices.') +
      (r.pushed ? ' Saved this device\u2019s changes to GitHub.' : '') +
      ' This device now has ' + plural(r.totals.games, 'game') + ' and ' + plural(r.totals.balls, 'ball') + '.';
  }

  function syncLine() {
    var v = getVault();
    var bits = [];
    if (v.info.dirty) bits.push('Some games are only on this device so far.');
    else if (v.info.lastSync) bits.push('Synced at ' + new Date(v.info.lastSync).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.');
    if (ui.status) bits.push(ui.status);
    if (ui.syncNote) bits.push(ui.syncNote);
    return bits.join(' ');
  }

  /* "Hammer, Storm" across every game in a set. */
  function setBalls(set) {
    var seen = [];
    set.games.forEach(function (g) {
      S.ballsInGame(g).forEach(function (id) { if (seen.indexOf(id) === -1) seen.push(id); });
    });
    return seen.length ? seen.map(ballName).join(', ') : '—';
  }

  /* The same balls with their pictures, for the list. */
  function setBallRow(set) {
    var seen = [];
    set.games.forEach(function (g) { S.ballsInGame(g).forEach(function (id) { if (seen.indexOf(id) === -1) seen.push(id); }); });
    if (!seen.length) return '\u2014';
    return el('span', { class: 'sh-ballrow' }, seen.map(function (id) { return el('span', { class: 'sh-ballrow', title: ballName(id) }, [thumb(id, 'sm'), seen.length === 1 ? ballName(id) : null]); }));
  }

  function gamesPage() {
    var all = allGames();
    var open = all.filter(function (g) { return g.status === 'open'; })
      .sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); })[0];
    var sets = S.setsOf(all, { all: true });
    var shown = sets.filter(function (x) { return x.games.some(function (g) { return g.status === 'done'; }); });
    var doneCount = all.filter(function (g) { return g.status === 'done'; }).length;
    var pending = !open && sets.filter(function (x) { return !x.standalone && x.games.length < x.size; }).slice(-1)[0];

    var top = [];
    if (open) {
      var pos = S.position(open);
      top.push(el('div', { class: 'sh-resume' }, [
        el('div', null, [
          el('strong', { text: 'Game in progress' }),
          el('span', { text: ' · ' + [setLabel(open), pos ? 'frame ' + (pos.frame + 1) : 'ready to save'].filter(Boolean).join(' · ') }),
        ]),
        el('a', { class: 'sh-btn is-primary', href: '#/shots/game/' + open.id, text: 'Resume' }),
      ]));
    } else if (pending) {
      top.push(el('div', { class: 'sh-resume' }, [
        el('div', null, [
          el('strong', { text: 'Series in progress' }),
          el('span', { text: ' · ' + pending.games.length + ' of ' + pending.size + ' games · ' + pending.total + ' so far' }),
        ]),
        el('a', { class: 'sh-btn is-primary', href: '#/shots/new/' + pending.id, text: 'Bowl game ' + (pending.games.length + 1) }),
      ]));
    }
    top.push(el('div', { class: 'sh-actions' }, [
      el('a', { class: 'sh-btn ' + (open || pending ? '' : 'is-primary'), href: '#/shots/new', text: 'Start a game' }),
      button('Sync now', function () {
        ui.status = '';
        ui.syncNote = 'Syncing\u2026';
        rerender();
        backgroundSync(true);
      }),
      el('a', { class: 'sh-btn', href: '#/shots/import', text: 'Import games' }),
    ]));
    var line = syncLine();
    if (line) top.push(el('p', { class: 'sh-note', text: line }));
    var offDates = S.dateMismatches(library().games);
    if (offDates.length) {
      top.push(el('div', { class: 'sh-resume' }, [
        el('span', { text: plural(offDates.length, 'game') + ' dated differently from the first game of their series.' }),
        el('a', { class: 'sh-btn', href: '#/shots/tidy', text: 'Review' }),
      ]));
    }

    /* The filters apply to a series as a whole: it stays if any of its games fit, so a series is
       never shown with games missing from it. */
    var gf = ui.gameFilters;
    var doneGames = all.filter(function (g) { return g.status === 'done'; });
    var period = periodRange(gf.period);
    var matching = shown.filter(function (set) {
      return set.games.some(function (g) {
        if (g.status !== 'done') return false;
        if (!S.filter([g], { pattern: gf.pattern, location: gf.location, event: gf.event, from: period.from }).length) return false;
        return !gf.ball || S.ballsInGame(g).indexOf(gf.ball) !== -1;
      });
    });
    var filtering = !!(gf.pattern || gf.location || gf.event || gf.ball || gf.period !== 'all');
    var rows = matching.map(function (set) { return { name: set.date || '', set: set }; });
    var columns = [
      { key: 'date', label: 'Date', className: 'col-tight', defaultDir: 'desc', value: function (r) { return r.set.date; },
        render: function (r) {
          var set = r.set;
          var tag = set.event === 'league' || set.event === 'tournament'
            ? el('span', { class: 'sh-tag is-' + set.event, text: set.event === 'league' ? 'L' : 'T',
              title: set.event === 'league' ? 'League' : 'Tournament', role: 'img', 'aria-label': set.event === 'league' ? 'League' : 'Tournament' }) : null;
          return el('span', { class: 'sh-datecell' }, [
            el('a', { href: set.standalone ? '#/shots/game/' + set.games[0].id : '#/shots/series/' + set.id, text: UI.shortDate(set.date) }),
            tag,
          ]);
        } },
      { key: 'games', label: 'Games', sortable: false, className: 'col-name',
        render: function (r) {
          var out = [];
          r.set.games.forEach(function (g, i) {
            if (i) out.push(el('span', { class: 'sh-dot', text: ' · ' }));
            out.push(g.status === 'done'
              ? el('a', { class: 'sh-score', href: '#/shots/game/' + g.id, text: String(S.score(g).total) })
              : el('a', { class: 'sh-score is-open', href: '#/shots/game/' + g.id, text: 'open' }));
            if (g.status === 'done') out.push(badgeIcons(g));
          });
          return el('span', { class: 'sh-scores' }, out);
        } },
      { key: 'series', label: 'Series', className: 'num-strong', value: function (r) { return r.set.standalone ? null : r.set.total; },
        render: function (r) {
          var set = r.set;
          if (set.standalone) return el('span', { class: 'muted', text: '—' });
          return set.complete ? el('span', null, [String(set.total), setBadgeIcons(set)])
            : el('span', { class: 'muted', title: set.finished + ' of ' + set.size + ' games bowled', text: set.total + ' (' + set.finished + '/' + set.size + ')' });
        } },
      { key: 'avg', label: 'Avg', value: function (r) { return r.set.average; }, render: function (r) { return UI.avg(r.set.average); } },
      { key: 'ball', label: 'Ball', optional: true, value: function (r) { return setBalls(r.set); }, render: function (r) { return setBallRow(r.set); } },
      { key: 'pattern', label: 'Pattern', optional: true, value: function (r) { return r.set.pattern || ''; },
        render: function (r) { return r.set.pattern || '—'; } },
      { key: 'location', label: 'Location', optional: true, value: function (r) { return r.set.location || ''; },
        render: function (r) { return r.set.location || '—'; } },
    ];
    var listBody;
    if (!shown.length) listBody = UI.empty('Start a game and finish it to see it here.');
    else listBody = el('div', null, [
      el('div', { class: 'card-body' }, gamesFilterBox(doneGames)),
      matching.length
        ? UI.table({ columns: columns, rows: rows, state: ui.gamesState, onSort: rerender })
        : el('div', { class: 'card-body sh-stack' }, [
          UI.empty('No series or games match these filters.'),
          el('div', { class: 'sh-actions' }, button('Clear filters', clearGameFilters)),
        ]),
    ]);
    draw([
      head('Shot tracker', plural(doneCount, 'game') + ' recorded'),
      subnav('games'),
      UI.card(null, null, el('div', { class: 'card-body sh-stack' }, top)),
      UI.card('Series and games', shown.length
        ? (filtering ? 'Showing ' + matching.length + ' of ' + shown.length + '. Newest first.' : 'Newest first. Tap a date for the series.') : null, listBody),
    ]);
  }

  /* Carry: when the first ball reached the pocket, how often it was a strike. Pocket, high and light all
     count as reaching it (Brooklyn and other do not), the same hits as Any pocket %. The note also gives
     the flush-pocket-only figure. Strike % is different: it counts every first ball however it hit. */
  function carryTile(a) {
    var any = a.inPocket;
    var pk = a.hits.pocket;
    return UI.stat('Carry %', pct1(any.strikePct),
      any.n ? any.strikes + ' strikes on ' + plural(any.n, 'first ball') + ' that hit the pocket, high or light.' +
        (pk.n && pk.n < any.n ? ' Flush pocket only: ' + pct1(pk.strikePct) + ' (' + pk.strikes + ' of ' + pk.n + ').' : '')
        : 'No first ball recorded as hitting the pocket, high or light yet.');
  }

  /* The summary under a series or a single game: whatever leads (the total, the average...) and then
     the same shot figures, then how the first ball hit. `a` is S.analyze over the games shown. */
  function shotSummary(a, lead) {
    var tiles = UI.statGrid(lead.concat([
      UI.stat('Strike %', pct1(a.strikePct), a.strikes + ' strikes in ' + plural(a.racks, 'first ball') + ', fill balls included.'),
      UI.stat('Spare %', pct1(a.sparePct), a.spares + ' of ' + plural(a.attempts, 'spare try', 'spare tries') + '.'),
      UI.stat('Makeable spare %', pct1(a.makeablePct), a.makeable.made + ' of ' + a.makeable.attempts + ' tries that were not splits.'),
      UI.stat('Open frames', String(a.opens)),
      UI.stat('First-ball avg', UI.avg(a.firstBallAvg), 'Pins knocked down by the first ball, on average.'),
    ]));
    var hitTiles = a.hitsRecorded
      ? el('div', { class: 'sh-stack' }, [
        el('h3', { class: 'sh-subhead', text: 'How the first ball hit' }),
        UI.statGrid([UI.stat('Any pocket %', pct1(a.inPocket.pct),
          a.inPocket.n + ' of ' + plural(a.hitsRecorded, 'first ball') + ': pocket, high and light together, so not Brooklyn or other.'),
          carryTile(a)].concat(S.HITS.map(function (k) {
          return UI.stat(S.HIT_LABELS[k] + ' %', pct1(a.hits[k].pct),
            a.hits[k].n + ' of ' + plural(a.hitsRecorded, 'first ball') + ' where you recorded how it hit.');
        }))),
      ])
      : el('p', { class: 'sh-note', text: 'Record how each first ball hit (pocket, high, light, Brooklyn) and its shares appear here.' });
    return { tiles: tiles, hitTiles: hitTiles };
  }

  /* One set: its games together, with the series figures. */
  function setPage(id) {
    var set = S.setsOf(allGames(), { all: true }).filter(function (x) { return x.id === id; })[0];
    if (!set || set.standalone) {
      draw([head('Series not found'), subnav('games'), UI.card(null, null, el('p', { class: 'sh-note' }, [
        'That series is not in your vault. ', el('a', { href: '#/shots/games', text: 'Back to games' }), '.',
      ]))]);
      return;
    }
    var done = set.games.filter(function (g) { return g.status === 'done'; });
    var a = S.analyze(done);
    var heading = set.complete ? 'Series: ' + set.total : 'Series in progress: ' + set.total + ' so far';
    var summary = shotSummary(a, [
      UI.stat(set.complete ? 'Series' : 'So far', String(set.total)),
      UI.stat('Average', UI.avg(set.average)),
      UI.stat('High game', UI.num(a.high)),
      UI.stat('Low game', UI.num(a.low)),
    ]);
    var tiles = summary.tiles, hitTiles = summary.hitTiles;
    var next = set.games.length < set.size;
    var blocks = set.games.map(function (g, i) {
      var sc = S.score(g);
      return UI.card('Game ' + (g.gameNo || i + 1) + (g.status === 'done' ? ': ' + sc.total : ' (open)'),
        g.lane ? 'lane ' + g.lane : null,
        el('div', { class: 'sh-cardwrap' }, [
          ballPics(g),
          badgeChips(g),
          pinStrip(g),
          scorecard(g, null, { editable: true }),
          hitKey(g),
          el('p', { class: 'sh-hint sh-tapnote' }, el('a', { href: '#/shots/game/' + g.id, text: g.status === 'done' ? 'Open this game' : 'Resume this game' })),
          el('div', { class: 'sh-actions sh-center' }, [
            set.games.length > 1 ? button('Remove from series', once(function () {
              if (!window.confirm('Take game ' + (g.gameNo || i + 1) + ' out of this series? It stays as a single game and the others are renumbered.')) return;
              return saveGames(S.leaveSet(set.games, g.id)).then(function () { backgroundSync(); rerender(); });
            })) : null,
            button('Delete', once(function () {
              if (!window.confirm('Delete game ' + (g.gameNo || i + 1) + '? This cannot be undone.')) return;
              return deleteGame(g).then(function () { location.hash = set.games.length > 1 ? '#/shots/series/' + set.id : '#/shots/games'; rerender(); });
            }), 'danger'),
          ]),
        ]));
    });
    /* Change the length of the series, or bring in a game that was entered on its own. */
    var sizeSelect = el('select', null, [2, 3, 4, 5, 6, 7, 8].filter(function (n) { return n >= set.games.length; }).map(function (n) {
      return el('option', { value: String(n), selected: n === set.size }, n + ' games');
    }));
    var singles = S.setsOf(allGames(), { all: true }).filter(function (x) { return x.standalone; }).map(function (x) { return x.games[0]; })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    var pickSingle = el('select', null, singles.map(function (g) {
      return el('option', { value: g.id }, UI.shortDate(g.date) + ' · ' + (g.status === 'done' ? S.score(g).total : 'open') +
        (g.lane ? ' · lane ' + g.lane : '') + (S.ballsInGame(g).length ? ' · ' + ballName(S.ballsInGame(g)[0]) : ''));
    }));
    var manage = UI.card('Manage this series', 'Games in it, and which games belong', el('div', { class: 'card-body sh-stack' }, [
      el('div', { class: 'sh-actions' }, [
        field('Games in the series', sizeSelect),
        button('Change length', once(function () {
          var size = Number(sizeSelect.value);
          if (size === set.size) return;
          return saveGames(S.resizeSet(set.games, size)).then(function () { backgroundSync(); rerender(); });
        })),
      ]),
      next ? null : el('div', { class: 'sh-actions' }, el('a', { class: 'sh-btn', href: '#/shots/new/' + set.id, text: 'Add another game to this series' })),
      el('div', { class: 'sh-actions' }, el('a', {
        class: 'sh-btn', href: '#/shots/game/' + set.games[0].id, text: 'Correct the night\u2019s details',
        onclick: function () { ui.editDetails = set.games[0].id; },
      })),
      singles.length ? el('div', { class: 'sh-actions' }, [
        field('Add a game you already entered', pickSingle),
        button('Add to series', once(function () {
          var picked = singles.filter(function (g) { return g.id === pickSingle.value; })[0];
          if (!picked) return;
          return saveGames(S.joinSet(set.games, picked)).then(function () { backgroundSync(); rerender(); });
        })),
      ]) : el('p', { class: 'sh-note', text: 'Games that are not in a series show up here to add. None right now.' }),
    ]));

    draw([
      head(heading, [UI.shortDate(set.date), set.pattern, set.location].filter(Boolean).join(' · ')),
      subnav('games'),
      UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [
        setBadgeChips(set),
        tiles,
        hitTiles,
        next ? el('div', { class: 'sh-actions' }, el('a', { class: 'sh-btn is-primary', href: '#/shots/new/' + set.id, text: 'Bowl game ' + (set.games.length + 1) + ' of ' + set.size })) : null,
        done.length ? sharePanel(set.complete ? 'Share series scorecard' : 'Share scorecard so far', done, 'series-' + (set.date || today())) : null,
        set.games.length > 1 ? el('p', { class: 'sh-note', text: 'Games: ' + set.games.map(function (g) {
          return g.status === 'done' ? S.score(g).total : 'open';
        }).join(' · ') }) : null,
      ])),
    ].concat(blocks).concat([manage]));
  }

  /* ---------- starting a game ---------- */

  function ballPicker(label, noneLabel, value) {
    var balls = activeBalls();
    var select = el('select');
    if (noneLabel) select.appendChild(el('option', { value: '' }, noneLabel));
    balls.forEach(function (b) { select.appendChild(el('option', { value: b.id }, b.name)); });
    select.appendChild(el('option', { value: NEW }, '＋ New ball…'));
    var input = el('input', { type: 'text', placeholder: 'Ball name', autocapitalize: 'words' });
    var pic = thumb(null, 'md');
    function sync() {
      input.hidden = select.value !== NEW;
      var next = thumb(select.value, 'md');
      pic.replaceWith(next);
      pic = next;
    }
    select.addEventListener('change', sync);
    select.value = value && balls.some(function (b) { return b.id === value; }) ? value : (noneLabel ? '' : (balls[0] ? balls[0].id : NEW));
    sync();
    return {
      node: field(label, el('div', { class: 'sh-pair' }, [el('div', { class: 'sh-ballrow' }, [pic, select]), input])),
      /* Resolves to { id } or { name } for a ball that still has to be created. */
      /* Moves the picker to a ball (or "same ball" when there is none). */
      set: function (id) {
        var ok = !id || balls.some(function (b) { return b.id === id; });
        if (!ok) return;
        select.value = id || (noneLabel ? '' : select.value);
        sync();
      },
      read: function () {
        if (select.value === NEW) return input.value.trim() ? { name: input.value.trim() } : { missing: true };
        return { id: select.value || null };
      },
    };
  }

  function newGamePage(wanted) {
    var all = allGames();
    var games = all.slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); });
    var last = games[0] || {};

    /* A set with games still to bowl can be carried on. The newest one is the
       default when it is recent, or when the page was opened for it. */
    var openSets = S.setsOf(all, { all: true }).filter(function (x) { return !x.standalone && (x.games.length < x.size || x.id === wanted); })
      .sort(function (a, b) { return (b.games[b.games.length - 1].createdAt || '').localeCompare(a.games[a.games.length - 1].createdAt || ''); });
    var recent = openSets.filter(function (x) {
      var at = Date.parse(x.games[x.games.length - 1].createdAt || '');
      return at && Date.now() - at < 36 * 3600 * 1000;
    })[0];
    var chosen = wanted ? openSets.filter(function (x) { return x.id === wanted; })[0] : recent;
    var base = chosen ? chosen.games[chosen.games.length - 1] : last;

    var carry = base.id ? S.currentBalls(base) : {};
    /* A set is bowled on one date and starts on one lane, so the rest of it follows the first game. */
    var starter = chosen ? chosen.games[0] : null;
    var date = el('input', { type: 'date', value: starter && starter.date ? starter.date : today(), required: true });
    var meta0 = starter || base;
    var where = el('input', { type: 'text', list: 'sh-locations', value: meta0.location || '', autocapitalize: 'words', placeholder: 'e.g. Leisure Time Bowling' });
    var pattern = el('input', { type: 'text', list: 'sh-patterns', value: meta0.pattern || '', autocapitalize: 'words', placeholder: 'e.g. Kegel Flagship, house shot' });
    var event = el('select', null, S.EVENTS.map(function (e) {
      return el('option', { value: e, selected: e === (meta0.event || 'league') }, e.charAt(0).toUpperCase() + e.slice(1));
    }));
    var lane = el('input', { type: 'text', inputmode: 'numeric', placeholder: 'e.g. 23', value: starter && starter.lane ? starter.lane : '' });
    var strike = ballPicker('Ball', null, carry.strike);
    var spare = ballPicker('Spare ball (if different)', 'Same ball', base.spareBall);
    var err = errorLine();

    /* Which set this game belongs to. */
    var setSelect = el('select', null, [
      el('option', { value: 'new' }, 'A new series'),
      el('option', { value: 'single' }, 'A single game, not in a series'),
    ].concat(openSets.map(function (x) {
      return el('option', { value: x.id }, (x.games.length < x.size ? 'Game ' + (x.games.length + 1) + ' of ' + x.size + ' in' : 'Add game ' + (x.games.length + 1) + ' to') + ' the series from ' + UI.shortDate(x.date) +
        ' (' + x.games.map(function (g) { return g.status === 'done' ? S.score(g).total : 'open'; }).join(', ') + ')');
    })));
    var sizeSelect = el('select', null, [2, 3, 4, 5, 6].map(function (n) {
      return el('option', { value: String(n), selected: n === 3 }, n + ' games');
    }));
    var sizeField = field('Games in the series', sizeSelect, 'Three is the usual night.');
    setSelect.value = chosen ? chosen.id : 'new';
    function syncSet() { sizeField.hidden = setSelect.value !== 'new'; }
    setSelect.addEventListener('change', function () {
      syncSet();
      var picked = openSets.filter(function (x) { return x.id === setSelect.value; })[0];
      if (picked) {
        /* Everything about the night comes from the first game; the ball from the last. */
        var first = picked.games[0], last = picked.games[picked.games.length - 1];
        var balls = S.currentBalls(last);
        where.value = first.location || '';
        pattern.value = first.pattern || '';
        event.value = first.event || event.value;
        date.value = first.date || date.value;
        lane.value = first.lane || '';
        strike.set(balls.strike);
        spare.set(last.spareBall || '');
      }
    });
    syncSet();

    var form = el('form', {
      class: 'sh-form',
      onsubmit: once(function (e) {
        e.preventDefault();
        /* A game in this set that nothing has been bowled in yet is the one to carry on with. */
        var waiting = (openSets.filter(function (x) { return x.id === setSelect.value; })[0] || { games: [] }).games
          .filter(function (g) { return g.status === 'open' && !(g.frames || []).length; })[0];
        if (waiting) { location.hash = '#/shots/game/' + waiting.id; return; }
        var a = strike.read();
        var b = spare.read();
        if (a.missing || (b.missing)) return showError(err, 'Name the new ball, or pick one from the list.');
        var id;
        return getVault().commit(function (lib) {
          function resolve(pick) {
            if (pick.name) {
              var ball = { id: uid('b'), name: pick.name, updatedAt: now() };
              lib.balls.push(ball);
              return ball.id;
            }
            return pick.id;
          }
          var ballId = resolve(a);
          var spareId = b.name || b.id ? resolve(b) : null;
          var meta = {
            date: date.value || today(), location: where.value.trim(), pattern: pattern.value.trim(),
            event: event.value, lane: lane.value.trim(), ball: ballId, spareBall: spareId === ballId ? null : spareId,
          };
          var picked = openSets.filter(function (x) { return x.id === setSelect.value; })[0];
          if (picked) {
            meta.setId = picked.id;
            meta.setSize = picked.size;
            meta.gameNo = Math.max.apply(null, picked.games.map(function (g) { return g.gameNo || 0; })) + 1;
            /* Adding to a full series makes it one game longer. */
            if (meta.gameNo > picked.size) {
              meta.setSize = meta.gameNo;
              lib.games.forEach(function (x, i) {
                if (x.setId === picked.id) { x.setSize = meta.gameNo; x.updatedAt = now(); }
              });
            }
          } else if (setSelect.value === 'new') {
            meta.setId = uid('s');
            meta.gameNo = 1;
            meta.setSize = Number(sizeSelect.value) || 3;
          }
          var g = S.newGame(meta);
          lib.games.push(g);
          id = g.id;
        }).then(function () {
          ui.draft = null;
          location.hash = '#/shots/game/' + id;
        }, function (ex) { showError(err, ex.message); });
      }),
    }, [
      el('div', { class: 'sh-grid' }, [field('Part of', setSelect), sizeField]),
      el('div', { class: 'sh-grid' }, [
        field('Date', date),
        field('Event', event),
        field('Location', where),
        field('Lane', lane),
      ]),
      field('Oil pattern', pattern, 'Whatever you call it: the name on the sheet, or house / sport / flat.'),
      el('div', { class: 'sh-grid' }, [strike.node, spare.node]),
      err,
      el('div', { class: 'sh-actions' }, [
        el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Start game' }),
        el('a', { class: 'sh-btn', href: '#/shots/games', text: 'Cancel' }),
      ]),
    ]);

    draw([
      head('New game', chosen ? 'Carrying on the series. Conditions and ball are as you left them.' : 'Set the conditions once; every shot is tagged with them.'),
      subnav('games'),
      UI.card(null, null, el('div', { class: 'card-body' }, [
        datalist('sh-locations', S.distinct(allGames(), 'location')),
        datalist('sh-patterns', S.distinct(allGames(), 'pattern')),
        form,
      ])),
    ]);
  }

  /* ---------- the scorecard ---------- */

  /* opts.editable: a finished frame is a link to correct just that frame.
     opts.editing: the frame being redone, shown highlighted. */
  /* Badge pictures: flames for a hot streak (more of them the longer the run),
     a tick for a clean game. */
  function artSvg(kind, level, size) {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size || 16));
    svg.setAttribute('height', String(size || 16));
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    function path(d, cls, extra) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', cls);
      Object.keys(extra || {}).forEach(function (k) { p.setAttribute(k, extra[k]); });
      svg.appendChild(p);
    }
    if (kind === 'flame') {
      path(S.ART.flame, 'art-flame fl-' + (level || 1));
      path(S.ART.flameCore, 'art-core');
    } else if (kind === 'trophy') {
      path(S.ART.trophy, 'art-trophy', { fill: 'none', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    } else if (kind === 'honor') {
      path(S.ART.medal, 'art-medal');
      path(S.ART.star, 'art-star');
    } else {
      path(S.ART.check, 'art-check', { fill: 'none', 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    }
    return svg;
  }

  /* What badges need to know about all the games (the records, the honor lines).
     Worked out once per page drawn, not once per badge. */
  var badgeMemo = null;
  function badgeCtx() {
    if (!badgeMemo) { var lib = library(); badgeMemo = S.context(lib.games || [], lib.settings || {}); }
    return badgeMemo;
  }

  /* One badge's pictures: flames for a hot streak, a tick for a clean game, a cup
     for a record, a medal with stars for an honor score. */
  function badgeArt(b, size) {
    if (b.key === 'hot') { var f = []; for (var i = 0; i < b.level; i++) f.push(artSvg('flame', b.level, size)); return f; }
    if (b.key === 'pr') return [artSvg('trophy', 0, size)];
    if (b.key === 'honor') return [artSvg('honor', b.level, size + 2)];
    return [artSvg('check', 0, size)];
  }

  function chipsFor(list) {
    if (!list.length) return null;
    return el('div', { class: 'sh-badges' }, list.map(function (b) {
      var label = b.key === 'pr' || b.key === 'honor' ? b.label + ' \u00b7 ' + b.total : b.label;
      return el('span', { class: 'sh-badge is-' + b.key + (b.key === 'hot' || b.key === 'honor' ? ' heat-' + b.level : ''), title: b.title }, badgeArt(b, 16).concat([el('span', { text: label })]));
    }));
  }

  /* The badges a game earned, as chips: "Turkey" with its flames, "Clean game" with a tick, "PR game 247". */
  function badgeChips(game) { return chipsFor(S.badges(game, badgeCtx())); }

  /* The badges of a whole series: honor series, PR series. */
  function setBadgeChips(set) { return chipsFor(S.setBadges(set, badgeCtx())); }

  function iconsFor(list) {
    if (!list.length) return null;
    return el('span', { class: 'sh-badge-icons' }, list.map(function (b) {
      return el('span', { class: 'sh-badge-icon is-' + b.key, title: b.title, role: 'img', 'aria-label': b.title }, badgeArt(b, 14)[0]);
    }));
  }

  /* The same badges as bare icons, small enough to sit beside a score in a list. */
  function badgeIcons(game) { return iconsFor(S.badges(game, badgeCtx())); }
  function setBadgeIcons(set) { return iconsFor(S.setBadges(set, badgeCtx())); }

  /* A tick for how a first ball hit: a dot for the pocket, a letter for the rest. */
  var HIT_GLYPH = { pocket: '\u2022', high: 'H', light: 'L', brooklyn: 'B', other: 'O' };
  function hasHits(hits) { return hits.some(function (row) { return row.some(Boolean); }); }

  /* The key to those ticks, for under a scorecard; nothing when no hit was recorded. */
  function hitKey(game) {
    if (!hasHits(S.frameHits(game))) return null;
    return el('p', { class: 'sh-hitkey', 'aria-label': 'Key to the marks under the frame numbers' },
      [el('span', { class: 'sh-hitkey-note', text: 'First ball:' })].concat(S.HITS.map(function (k) {
        return el('span', { class: 'sh-hitkey-item' }, [el('i', { class: 'sh-hit is-' + k, text: HIT_GLYPH[k], 'aria-hidden': 'true' }), ' ' + S.HIT_LABELS[k]]);
      })));
  }

  function scorecard(game, pos, opts) {
    opts = opts || {};
    var sc = S.score(game);
    var hot = S.heatFrames(game);
    var hits = S.frameHits(game);
    var showHits = hasHits(hits);
    var changed = {};
    S.switches(game).forEach(function (x) { changed[x.frame - 1] = true; });
    var cells = [];
    for (var f = 0; f < 10; f++) {
      var frame = sc.frames[f] || { marks: [], total: null };
      var boxes = f === 9 ? 3 : 2;
      var marks = [];
      /* The usual card: a strike in frames 1-9 sits in the right-hand box. */
      var shifted = f < 9 && frame.marks[0] && frame.marks[0].text === 'X';
      for (var b = 0; b < boxes; b++) {
        var m = shifted ? (b === 1 ? frame.marks[0] : null) : frame.marks[b];
        var current = pos && pos.frame === f && pos.shot === b;
        marks.push(el('span', {
          class: 'sh-mark' + (m && m.split ? ' is-split' : '') + (current ? ' is-now' : '') +
                 (m && m.text === 'X' ? ' is-strike' : ''),
          text: m ? m.text : '',
        }));
      }
      var bowled = (game.frames || [])[f] && S.frameDone(f, game.frames[f].shots || []);
      var link = opts.editable && bowled;
      cells.push(el(link ? 'a' : 'div', {
        style: hot[f] ? '--heat:' + hot[f].heat.toFixed(2) : null,
        class: 'sh-frame' + (hot[f] ? ' is-hot' : '') + (f === 9 ? ' is-tenth' : '') + (pos && pos.frame === f ? ' is-current' : '') +
               (changed[f] ? ' has-switch' : '') + (opts.editing === f ? ' is-editing' : '') + (link ? ' is-link' : ''),
        href: link ? '#/shots/game/' + game.id + '/frame/' + (f + 1) : null,
        'aria-label': link ? 'Edit frame ' + (f + 1) : null,
        title: link ? 'Tap to correct frame ' + (f + 1) : (changed[f] ? 'Ball changed in this frame' : null),
      }, [
        el('span', { class: 'sh-fno' }, hot[f] && hot[f].first ? [String(f + 1), el('span', { class: 'sh-hotmark', 'aria-hidden': 'true' }, artSvg('flame', 1, 11))] : String(f + 1)),
        showHits ? el('span', { class: 'sh-hitrow' }, (hits[f] || []).map(function (k) {
          return k ? el('i', { class: 'sh-hit is-' + k, text: HIT_GLYPH[k], title: S.HIT_LABELS[k] + ' hit' }) : el('i', { class: 'sh-hit is-none', text: '\u00a0' });
        })) : null,
        el('div', { class: 'sh-marks' }, marks),
        el('span', { class: 'sh-total', text: frame.total == null ? '' : String(frame.total) }),
      ]));
    }
    return el('div', { class: 'sh-card', role: 'group', 'aria-label': 'Scorecard' }, cells);
  }

  /* ---------- pin deck ---------- */

  /* One rack of ten dots: grey for the pins the first ball took, green for the ones the spare try
     picked up, red for the ones left standing. Pins known only by count are drawn as plain rings. */
  function rackSvg(first, attempt, bonus) {
    var NS = 'http://www.w3.org/2000/svg';
    var gap = 11, r = 4.4;
    var guess = first.shot.approx || (attempt && attempt.shot.approx);
    var leave = S.cleanPins(first.standing);
    var left = attempt ? S.cleanPins(attempt.standing) : leave;
    var label = leave.length ? (attempt ? (left.length ? 'Left ' + leave.join('-') + ', spare try left ' + left.join('-') : 'Left ' + leave.join('-') + ', spared') : 'Left ' + leave.join('-')) : 'Strike';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'sh-leavedeck sh-rack');
    svg.setAttribute('viewBox', '0 0 ' + (gap * 3 + r * 2 + 2) + ' ' + (gap * 3 + r * 2 + 2));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label + (guess ? ' (which pins is not known)' : ''));
    var title = document.createElementNS(NS, 'title');
    title.textContent = label;
    svg.appendChild(title);
    S.DECK.forEach(function (row, ri) {
      row.forEach(function (pin, ci) {
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', String(1 + r + (ci + (4 - row.length) / 2) * gap));
        dot.setAttribute('cy', String(1 + r + ri * gap));
        dot.setAttribute('r', String(r));
        dot.setAttribute('class', guess ? 'pd-guess' : leave.indexOf(pin) === -1 ? 'pd-gone' : left.indexOf(pin) !== -1 ? (bonus ? 'pd-bonus' : 'pd-left') : 'pd-spare');
        svg.appendChild(dot);
      });
    });
    return svg;
  }

  /* A row of racks lined up over the scorecard's frames: what the first ball left and how the spare try went. */
  function pinStrip(game) {
    var cells = [];
    for (var f = 0; f < 10; f++) {
      var racks = [];
      S.walk({ frames: [(game.frames || [])[f] || { shots: [] }] }).forEach(function (c) {
        if (c.fresh) racks.push({ first: c, attempt: null });
        else if (racks.length) racks[racks.length - 1].attempt = c;
      });
      cells.push(el('div', { class: 'sh-pincell' + (f === 9 ? ' is-tenth' : '') }, racks.slice(0, 3).map(function (rk, i) { return rackSvg(rk.first, rk.attempt, f === 9 && i > 0); })));
    }
    return el('div', { class: 'sh-pinstrip', role: 'group', 'aria-label': 'Pins left in each frame' }, cells);
  }

  /* One shot drawn on the deck: pins still standing are filled, pins this ball
     knocked down are rings, pins already down before it are faint. A shot whose
     pins are only known by count (from an import) shows them dashed. */
  function shotDeck(c) {
    var NS = 'http://www.w3.org/2000/svg';
    var gap = 11, r = 4.4;
    var standing = S.cleanPins(c.standing), before = c.before || [];
    var label = S.describeShot({ fresh: c.fresh, before: before }, standing);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'sh-leavedeck sh-shotdeck');
    svg.setAttribute('viewBox', '0 0 ' + (gap * 3 + r * 2 + 2) + ' ' + (gap * 3 + r * 2 + 2));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label + (c.shot && c.shot.approx ? ' (which pins is not known)' : ''));
    var title = document.createElementNS(NS, 'title');
    title.textContent = label;
    svg.appendChild(title);
    S.DECK.forEach(function (row, ri) {
      row.forEach(function (pin, ci) {
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', String(1 + r + (ci + (4 - row.length) / 2) * gap));
        dot.setAttribute('cy', String(1 + r + ri * gap));
        var cls = before.indexOf(pin) === -1 ? 'ld-gone' : standing.indexOf(pin) !== -1 ? (c.shot && c.shot.approx ? 'ld-guess' : 'ld-up') : 'ld-hit';
        dot.setAttribute('r', String(cls === 'ld-gone' ? 2 : r));
        dot.setAttribute('class', cls);
        svg.appendChild(dot);
      });
    });
    return svg;
  }

  /* "Strike", "Spare" or how many fell, in a word beside the picture. */
  function shotNote(c) {
    var standing = S.cleanPins(c.standing), before = c.before || [];
    if (!standing.length) return c.fresh ? 'Strike' : 'Spare';
    var down = before.length - standing.length;
    return down === 0 ? 'Miss' : down + ' down';
  }

  /* A small picture of a leave: the pins left standing are filled, the rest are
     faint. `key` is the leave as "7-10"; the name goes in the tooltip and label. */
  function leaveDeck(key, label) {
    var up = String(key).split('-').map(Number);
    var NS = 'http://www.w3.org/2000/svg';
    var gap = 11, r = 4.4;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'sh-leavedeck');
    svg.setAttribute('viewBox', '0 0 ' + (gap * 3 + r * 2 + 2) + ' ' + (gap * 3 + r * 2 + 2));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
    var title = document.createElementNS(NS, 'title');
    title.textContent = label;
    svg.appendChild(title);
    S.DECK.forEach(function (row, ri) {
      row.forEach(function (pin, ci) {
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', String(1 + r + (ci + (4 - row.length) / 2) * gap));
        c.setAttribute('cy', String(1 + r + ri * gap));
        c.setAttribute('r', String(r));
        c.setAttribute('class', up.indexOf(pin) !== -1 ? 'ld-up' : 'ld-down');
        svg.appendChild(c);
      });
    });
    return svg;
  }

  function pinDeck(before, standing, onToggle) {
    return el('div', { class: 'sh-deck', role: 'group', 'aria-label': 'Pin deck' }, S.DECK.map(function (row) {
      return el('div', { class: 'sh-row' }, row.map(function (pin) {
        var live = before.indexOf(pin) !== -1;
        var up = standing.indexOf(pin) !== -1;
        return el('button', {
          type: 'button',
          class: 'sh-pin' + (live ? '' : ' is-gone') + (up ? ' is-up' : ''),
          disabled: !live,
          'aria-pressed': live ? (up ? 'true' : 'false') : null,
          'aria-label': 'Pin ' + pin + (live ? (up ? ', standing' : ', down') : ', already down'),
          onclick: function () { onToggle(pin); },
        }, String(pin));
      }));
    }));
  }

  /* ---------- a game ---------- */

  function gamePage(id, rest) {
    var game = gameById(id);
    if (!game) {
      draw([head('Game not found'), subnav('games'), UI.card(null, null, el('p', { class: 'sh-note' }, [
        'That game is not in your vault. ', el('a', { href: '#/shots/games', text: 'Back to games' }), '.',
      ]))]);
      return;
    }
    if (rest && rest[0] === 'frame') return editFramePage(game, Number(rest[1]) - 1);
    if (game.status === 'open') return entryPage(game);
    return reviewPage(game);
  }

  function saveGame(game) {
    game.updatedAt = now();
    return getVault().commit(function (lib) {
      var i = lib.games.map(function (g) { return g.id; }).indexOf(game.id);
      if (i === -1) lib.games.push(game); else lib.games[i] = game;
    });
  }

  /* Saves several games at once (a series being edited), each stamped as changed. */
  function saveGames(changed) {
    return getVault().commit(function (lib) {
      changed.forEach(function (g) {
        g.updatedAt = now();
        var i = lib.games.map(function (x) { return x.id; }).indexOf(g.id);
        if (i === -1) lib.games.push(g); else lib.games[i] = g;
      });
    });
  }

  /* All the games of the series this one belongs to, itself included. */
  function seriesOf(game) {
    var set = game.setId ? S.setsOf(allGames(), { all: true }).filter(function (x) { return x.id === game.setId; })[0] : null;
    return set ? set.games : [game];
  }

  /* Deleting a game from a series closes the gap in its numbering. */
  function deleteGame(game) {
    var changed = game.setId ? S.dropFromSet(seriesOf(game), game.id)
      : [Object.assign(JSON.parse(JSON.stringify(game)), { deleted: true })];
    return saveGames(changed).then(function () { backgroundSync(); });
  }

  /* A tap that arrives while the last one is still being saved is ignored, so
     a slow device cannot record the same thing twice. */
  function once(fn) {
    return function (ev) {
      /* Even a tap that is ignored must not fall through to a native form submit. */
      if (ev && ev.type === 'submit') ev.preventDefault();
      if (ui.busy) return;
      ui.busy = true;
      var release = function () { ui.busy = false; };
      var timer = setTimeout(release, 15000);
      var done = function () { clearTimeout(timer); release(); };
      var result;
      try { result = fn.apply(this, arguments); } catch (e) { done(); throw e; }
      Promise.resolve(result).then(done, done);
    };
  }

  function shotCount(game) { return S.walk(game).length; }

  /* "Game 2 of 3" for a game in a set. */
  function setLabel(game) {
    return game.setId ? 'Game ' + (game.gameNo || 1) + ' of ' + (game.setSize || 3) : null;
  }

  /* The ball in hand is whatever the game last used, so a switch carries on
     into the next shot, and survives leaving the game and coming back. */
  function freshDraft(game, pos) {
    var carrying = S.currentBalls(game);
    ui.draft = {
      id: game.id, shots: shotCount(game), standing: [], hit: null, miss: null, ballOpen: false,
      ball: pos.fresh ? carrying.strike : carrying.spare,
    };
  }

  function entryPage(game) {
    ui.game = game;
    var pos = S.position(game);
    /* One short line instead of the title and tabs, so the entry controls
       and Save stay on screen without scrolling. */
    var nodes = [
      el('div', { class: 'sh-minihead' }, [
        el('a', { href: '#/shots/games', class: 'sh-back', text: '\u2039 Games' }),
        el('span', { class: 'sh-minititle', text: [game.pattern, setLabel(game), UI.shortDate(game.date), game.lane ? 'lane ' + game.lane : null]
          .filter(Boolean).join(' \u00b7 ') }),
      ]),
      el('section', { class: 'card sh-cardwrap sh-cardwrap-tight' }, [
        scorecard(game, pos, { editable: true }),
      ]),
    ];

    if (!pos) {
      nodes.push(finishCard(game));
    } else {
      if (!ui.draft || ui.draft.id !== game.id || ui.draft.shots !== shotCount(game)) freshDraft(game, pos);
      ui.panel = el('section', { class: 'card sh-entry' });
      fillPanel(game, pos, liveIO(game));
      nodes.push(ui.panel);
    }
    nodes.push(el('p', { class: 'sh-note sh-leave' }, [
      shotCount(game) ? 'Tap a frame on the card to correct it. ' : null,
      'Saved on this device after every shot, so ',
      el('a', { href: '#/shots/games', text: 'leave any time' }),
      ' and pick up later.',
    ]));
    nodes.push(el('p', { class: 'sh-note sh-leave' }, [
      button('Delete this game', once(function () {
        if (!window.confirm('Delete this game and everything entered in it?')) return;
        var series = game.setId ? seriesOf(game) : [];
        return deleteGame(game).then(function () {
          ui.draft = null;
          location.hash = series.filter(function (g) { return g.id !== game.id; }).length ? '#/shots/series/' + game.setId : '#/shots/games';
        });
      }), 'danger'),
    ]));
    draw(nodes);
  }

  /* How the panel saves, for a live game... */
  function liveIO(game) {
    function done() { ui.draft = null; entryPage(gameById(game.id)); }
    return {
      canUndo: shotCount(game) > 0,
      commit: function (next, pos, d) {
        /* A spare ball chosen here stays until you change it. Choosing the
           strike ball again puts spares back on it. */
        if (!pos.fresh) next.spareBall = d.ball === S.currentBalls(next).strike ? null : d.ball;
        return saveGame(next).then(done);
      },
      undo: function () { return saveGame(S.undo(game)).then(done); },
    };
  }

  /* ...and for redoing one frame of a game that is already bowled. */
  function editIO(game, f) {
    return {
      canUndo: shotCount(ui.edit.work) > f,
      commit: function (next) {
        ui.edit.work = next;
        var frame = next.frames[f];
        if (frame && S.frameDone(f, frame.shots)) {
          var fixed = S.replaceFrame(game, f, frame.shots);
          return saveGame(fixed).then(function () {
            ui.edit = null;
            ui.draft = null;
            location.hash = '#/shots/game/' + game.id;
          });
        }
        ui.draft = null;
        editFramePage(game, f);
        return Promise.resolve();
      },
      undo: function () {
        ui.edit.work = S.undo(ui.edit.work);
        ui.draft = null;
        editFramePage(game, f);
        return Promise.resolve();
      },
    };
  }

  /* A scratch game that holds only the frame being redone, with the balls it
     was bowled with, so the panel can do its usual job. */
  function scratchFor(game, f) {
    var old = (game.frames[f] && game.frames[f].shots) || [];
    var work = { id: game.id + '~' + (f + 1), frames: [], ball: game.ball, spareBall: game.spareBall || null };
    for (var i = 0; i < f; i++) work.frames.push({ shots: [{ standing: [] }] });
    var rack = S.walk({ frames: [game.frames[f]] });
    if (rack[0] && rack[0].ball) work.ball = rack[0].ball;
    var spare = rack.filter(function (c) { return !c.fresh && c.ball; })[0];
    if (spare && spare.ball !== work.ball) work.spareBall = spare.ball;
    return work;
  }

  function editFramePage(game, f) {
    var frames = game.frames || [];
    if (!(f >= 0 && f < frames.length && S.frameDone(f, frames[f].shots || []))) {
      location.hash = '#/shots/game/' + game.id;
      return;
    }
    if (!ui.edit || ui.edit.id !== game.id || ui.edit.frame !== f) {
      ui.edit = { id: game.id, frame: f, work: scratchFor(game, f) };
      ui.draft = null;
    }
    var work = ui.edit.work;
    var pos = S.position(work);
    var was = S.score(game).frames[f].marks.map(function (m) { return m.text; }).join(' ');
    if (!ui.draft || ui.draft.id !== work.id || ui.draft.shots !== shotCount(work)) freshDraft(work, pos);
    ui.panel = el('section', { class: 'card sh-entry' });
    fillPanel(work, pos, editIO(game, f));
    draw([
      head('Correct frame ' + (f + 1), 'Enter the frame again. The frames after it stay as they are, and the card recalculates.'),
      subnav('games'),
      el('section', { class: 'card sh-cardwrap' }, [
        scorecard(game, null, { editing: f }),
        el('p', { class: 'sh-hint sh-tapnote', text: 'Frame ' + (f + 1) + ' is recorded as: ' + was }),
      ]),
      ui.panel,
      el('p', { class: 'sh-note' }, [
        el('a', { href: '#/shots/game/' + game.id, onclick: function () { ui.edit = null; ui.draft = null; }, text: 'Cancel and keep it as it was' }),
        '.',
      ]),
    ]);
  }

  function chips(options, current, onPick, label) {
    return el('div', { class: 'sh-chips', role: 'group', 'aria-label': label }, options.map(function (o) {
      return el('button', {
        type: 'button', class: 'sh-chip' + (current === o.value ? ' is-on' : ''),
        'aria-pressed': current === o.value ? 'true' : 'false',
        onclick: function () { onPick(o.value); },
      }, o.label);
    }));
  }

  var BOLT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 2 5 13.5h5.6L9.5 22 19 9.8h-5.7z"/></svg>';

  /* The entry panel. `work` is the game being bowled (or the one-frame scratch
     for a correction); `io` says how a saved shot is kept. */
  function fillPanel(work, pos, io) {
    var d = ui.draft;
    var panel = ui.panel;
    UI.clear(panel);

    var kind = pos.fresh ? (pos.tenth && pos.shot > 0 ? 'Fill ball' : 'First ball') : 'Spare try';
    var title = 'Frame ' + (pos.frame + 1) + ' · ' + kind;

    function refresh() { fillPanel(work, pos, io); }

    var err = errorLine();
    /* One tap that records the shot and moves on. */
    function quick(input) {
      var next;
      try { next = S.addShot(work, input); } catch (e) { return showError(err, e.message); }
      return io.commit(next, pos, d).then(null, function (e) { showError(err, e.message); });
    }

    var body = [];

    /* The ball: one quiet line beside the title, opened only to switch. */
    var carrying = S.currentBalls(work);
    var inHand = pos.fresh ? carrying.strike : carrying.spare;
    var ids = activeBalls().map(function (b) { return b.id; });
    [inHand, d.ball].forEach(function (id) { if (id && ids.indexOf(id) === -1) ids.push(id); });
    var role = pos.fresh ? 'Ball' : 'Spare ball';
    var switching = d.ball !== inHand;
    var children = [
      el('div', { class: 'card-head sh-entry-head' }, [
        el('div', { class: 'card-title' }, el('h2', { text: title })),
        el('div', { class: 'sh-ballsum' }, [
          el('span', { class: 'sh-ballrow', title: role + ': ' + ballName(d.ball) }, [
            thumb(d.ball, 'sm'),
            el('span', { class: 'sh-note sh-ballname' + (switching ? ' sh-switch' : ''), text: ballName(d.ball) + (switching ? ' (switching)' : '') }),
          ]),
          ids.length > 1 ? el('button', {
            type: 'button', class: 'link-button', 'aria-expanded': d.ballOpen ? 'true' : 'false',
            onclick: function () {
              d.ballOpen = !d.ballOpen; refresh();
              /* A ball added on another device arrives now, without leaving the game. */
              if (d.ballOpen) pullThen(function () { if (ui.panel === panel && d.ballOpen) refresh(); });
            },
          }, d.ballOpen ? 'Done' : 'Change') : null,
        ]),
      ]),
    ];

    /* Changing the ball opens a row above the controls. */
    if (d.ballOpen && ids.length > 1) {
      body.push(el('div', { class: 'sh-chips', role: 'group', 'aria-label': role }, ids.map(function (id) {
        return el('button', {
          type: 'button', class: 'sh-chip sh-ballchip' + (d.ball === id ? ' is-on' : ''),
          'aria-pressed': d.ball === id ? 'true' : 'false',
          onclick: function () { d.ball = id; refresh(); },
        }, [thumb(id, 'sm'), el('span', { text: ballName(id) })]);
      })));
      if (switching) {
        body.push(el('p', { class: 'sh-note sh-switch', text: pos.fresh
          ? 'Switching from ' + ballName(inHand) + ' to ' + ballName(d.ball) + '. First balls from here on use it' +
            (work.spareBall ? '.' : ', and so do spares.')
          : 'Switching spare ball from ' + ballName(inHand) + ' to ' + ballName(d.ball) + ' from here on.' }));
      }
    }

    /* The fast path: a strike, or the spare, in one tap, beside the deck. */
    var noPins = d.standing.length === 0;
    var quickBtn = el('button', {
      type: 'button',
      class: 'sh-btn is-primary sh-quick',
      disabled: !noPins,
      onclick: once(function () {
        if (pos.fresh) return quick({ standing: [], hit: d.hit || undefined, ball: d.ball });
        return quick({ standing: [], ball: d.ball });
      }),
      title: pos.fresh ? 'Saves a strike right now' : 'Saves the spare right now',
    }, [
      el('span', { class: 'sh-bolt', html: BOLT }),
      el('span', { class: 'sh-quick-text' }, [
        el('span', { text: pos.fresh ? 'Strike' : 'Spare' }),
        pos.fresh && d.hit ? el('small', { text: S.HIT_LABELS[d.hit].toLowerCase() }) : null,
      ]),
    ]);

    var deck = pinDeck(pos.before, d.standing, function (pin) {
      var i = d.standing.indexOf(pin);
      if (i === -1) d.standing.push(pin); else d.standing.splice(i, 1);
      d.standing.sort(function (a, b) { return a - b; });
      if (d.standing.length === 0) d.miss = null;
      refresh();
    });

    body.push(el('div', { class: 'sh-entrygrid' }, [
      el('div', { class: 'sh-deckcol' }, [
        el('span', { class: 'sh-hint', text: pos.fresh ? 'Tap the pins still up' : 'Left: ' + pos.before.join(', ') + ' · tap what is still up' }),
        deck,
      ]),
      el('div', { class: 'sh-sidecol' }, [
        quickBtn,
        button('Missed all', function () { d.standing = pos.before.slice(); refresh(); }, null,
          { disabled: d.standing.length === pos.before.length, title: 'Every pin still standing' }),
        button('Clear pins', function () { d.standing = []; d.miss = null; refresh(); }, null, { disabled: !d.standing.length }),
      ]),
    ]));

    if (pos.fresh) {
      body.push(el('div', { class: 'sh-group' }, [
        el('span', { class: 'sh-label', text: 'How did it hit? (optional)' }),
        chips(S.HITS.map(function (h) { return { value: h, label: S.HIT_LABELS[h] }; }), d.hit,
          function (v) { d.hit = d.hit === v ? null : v; refresh(); }, 'How the shot hit'),
      ]));
    } else {
      /* Always drawn, so the Save button does not jump when a pin is tapped. */
      body.push(el('div', { class: 'sh-group' + (d.standing.length ? '' : ' is-idle') }, [
        el('span', { class: 'sh-label', text: 'Which way did you miss? (optional)' }),
        chips([{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }], d.miss,
          function (v) { d.miss = d.miss === v ? null : v; refresh(); }, 'Which way the spare was missed'),
      ]));
    }

    /* Nothing is required: pins, how it hit and which way a spare went are all optional. */
    var ready = true;
    body.push(el('p', { class: 'sh-summary', text: S.describeShot(pos, d.standing) +
      (pos.fresh && d.hit ? ' · ' + S.HIT_LABELS[d.hit] : '') +
      (!pos.fresh && d.standing.length && d.miss ? ' · missed ' + d.miss : '') }));
    body.push(err);
    body.push(el('div', { class: 'sh-actions sh-saverow' }, [
      button('Save shot', once(function () {
        var input = { standing: d.standing, ball: d.ball };
        if (pos.fresh) input.hit = d.hit; else if (d.standing.length && d.miss) input.miss = d.miss;
        var next;
        try { next = S.addShot(work, input); } catch (e) { return showError(err, e.message); }
        return io.commit(next, pos, d).then(null, function (e) { showError(err, e.message); });
      }), d.standing.length || !pos.fresh ? 'primary' : null, { disabled: !ready }),
      button('Undo', once(function () { return io.undo(); }), null, { disabled: !io.canUndo, title: 'Undo the last shot' }),
    ]));

    children.push(el('div', { class: 'card-body sh-stack' }, body));
    UI.append(panel, children);
  }

  function finishCard(game) {
    var sc = S.score(game);
    var notes = el('textarea', { rows: 3, placeholder: 'Anything worth remembering: how the lanes played, what you changed…' }, game.notes || '');
    var err = errorLine();
    return el('section', { class: 'card' }, el('div', { class: 'card-body sh-stack' }, [
      el('h2', { class: 'sh-big', text: 'Game complete: ' + sc.total }),
      field('Notes', notes),
      err,
      el('div', { class: 'sh-actions' }, [
        button('Save game', once(function () {
          var done = JSON.parse(JSON.stringify(game));
          done.status = 'done';
          done.notes = notes.value.trim();
          return saveGame(done).then(function () {
            ui.draft = null;
            backgroundSync();
            location.hash = '#/shots/game/' + game.id;
            rerender();
          }, function (e) { showError(err, e.message); });
        }), 'primary'),
        button('Undo last shot', once(function () {
          return saveGame(S.undo(game)).then(function () { ui.draft = null; entryPage(gameById(game.id)); });
        })),
      ]),
    ]));
  }

  /* ---------- a finished game ---------- */

  /* The conditions of a game, which can be corrected: the date, event, place, oil
     pattern, lane and notes. The night's details (everything but the notes) can
     be changed for every game in the set at once. */
  function conditionsCard(game, mySet, detail) {
    var shared = mySet ? mySet.games.filter(function (g) { return g.id !== game.id; }) : [];
    var card = UI.card('Conditions', null, null);
    var head = card.querySelector('.card-head');
    var body = el('div');
    card.appendChild(body);

    function show() {
      UI.clear(body);
      if (ui.editDetails !== game.id) {
        if (head && !head.querySelector('.sh-edit-link')) {
          head.appendChild(el('button', { type: 'button', class: 'link-button sh-edit-link', onclick: function () { ui.editDetails = game.id; show(); } }, 'Edit'));
        }
        if (head) head.querySelector('.sh-edit-link').hidden = false;
        body.appendChild(el('dl', { class: 'sh-detail' }, detail.reduce(function (acc, row) {
          acc.push(el('dt', { text: row[0] }), typeof row[1] === 'object' ? el('dd', null, row[1]) : el('dd', { text: row[1] }));
          return acc;
        }, [])));
        return;
      }
      if (head && head.querySelector('.sh-edit-link')) head.querySelector('.sh-edit-link').hidden = true;
      var date = el('input', { type: 'date', value: game.date || today(), required: true });
      var event = el('select', null, S.EVENTS.map(function (e) {
        return el('option', { value: e, selected: e === game.event }, e.charAt(0).toUpperCase() + e.slice(1));
      }));
      var where = el('input', { type: 'text', list: 'sh-edit-locations', value: game.location || '', autocapitalize: 'words', placeholder: 'e.g. Leisure Time Bowling' });
      var pattern = el('input', { type: 'text', list: 'sh-edit-patterns', value: game.pattern || '', autocapitalize: 'words', placeholder: 'e.g. House' });
      var lane = el('input', { type: 'text', inputmode: 'numeric', value: game.lane || '', placeholder: 'e.g. 23' });
      var notes = el('textarea', { rows: 3, placeholder: 'Anything worth remembering' }, game.notes || '');
      var whole = el('input', { type: 'checkbox' });
      whole.checked = true;
      var err = errorLine();
      body.appendChild(el('form', {
        class: 'sh-form card-body sh-stack',
        onsubmit: once(function (e) {
          e.preventDefault();
          if (!date.value) return showError(err, 'A game needs a date.');
          var changed = [];
          var targets = whole.checked && shared.length ? shared.concat([game]) : [game];
          targets.forEach(function (g) {
            var next = JSON.parse(JSON.stringify(g));
            next.date = date.value; next.event = event.value;
            next.location = where.value.trim(); next.pattern = pattern.value.trim(); next.lane = lane.value.trim();
            if (g.id === game.id) next.notes = notes.value.trim();
            changed.push(next);
          });
          return saveGames(changed).then(function () { ui.editDetails = null; backgroundSync(); rerender(); }, function (ex) { showError(err, ex.message); });
        }),
      }, [
        datalist('sh-edit-locations', S.distinct(allGames(), 'location')),
        datalist('sh-edit-patterns', S.distinct(allGames(), 'pattern')),
        el('div', { class: 'sh-grid' }, [field('Date', date), field('Event', event), field('Location', where), field('Lane', lane)]),
        field('Oil pattern', pattern),
        field('Notes', notes),
        shared.length ? el('label', { class: 'sh-check' }, [whole, el('span', { text: 'Use the date, event, location, pattern and lane for all ' + (shared.length + 1) + ' games in this series (notes stay with this game)' })]) : null,
        err,
        el('div', { class: 'sh-actions' }, [
          el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Save details' }),
          button('Cancel', function () { ui.editDetails = null; show(); }),
        ]),
      ]));
    }
    show();
    return card;
  }

  /* Picked the wrong ball? Swap it, on this game or every game in the set that used it. */
  function fixBallCard(game, mySet) {
    var used = S.ballsInGame(game);
    if (!used.length) return null;
    var picks = used.map(function (id) { return { id: id, picker: ballPicker('Change ' + ballName(id) + ' to', 'Keep ' + ballName(id), '') }; });
    var others = mySet ? mySet.games.filter(function (g) { return g.id !== game.id; }) : [];
    var wholeSet = el('input', { type: 'checkbox' });
    var err = errorLine();

    function apply() {
      var changes = [];
      for (var i = 0; i < picks.length; i++) {
        var to = picks[i].picker.read();
        if (to.missing) return showError(err, 'Name the new ball, or pick one from the list.');
        if (to.name || (to.id && to.id !== picks[i].id)) changes.push({ from: picks[i].id, to: to });
      }
      if (!changes.length) return showError(err, 'Pick a different ball first.');
      showError(err, '');
      getVault().commit(function (lib) {
        var targets = wholeSet.checked ? others.map(function (g) { return g.id; }).concat(game.id) : [game.id];
        changes.forEach(function (c) {
          var to = c.to.id;
          if (c.to.name) {
            var ball = { id: uid('b'), name: c.to.name, updatedAt: now() };
            lib.balls.push(ball);
            to = ball.id;
          }
          lib.games.forEach(function (g, i) {
            if (targets.indexOf(g.id) === -1 || g.deleted || S.ballsInGame(g).indexOf(c.from) === -1) return;
            var fixed = S.replaceBall(g, c.from, to);
            fixed.updatedAt = now();
            lib.games[i] = fixed;
          });
        });
      }).then(function () {
        backgroundSync();
        rerender();
      }, function (ex) { showError(err, ex.message); });
    }

    return UI.card('Wrong ball?', 'Fix which ball was used. Your stats by ball follow the change', el('div', { class: 'card-body sh-stack' }, [
      el('div', { class: 'sh-stack' }, picks.map(function (p) { return p.picker.node; })),
      others.length ? el('label', { class: 'sh-check' }, [wholeSet, el('span', { text: 'Also fix the other ' + plural(others.length, 'game') + ' in this series that used it' })]) : null,
      el('p', { class: 'sh-note', text: 'This changes the ball on every shot it threw. To change the ball for just one frame, tap that frame on the card.' }),
      err,
      el('div', { class: 'sh-actions' }, button('Change ball', apply, 'primary')),
    ]));
  }

  function reviewPage(game) {
    var mySet = game.setId ? S.setsOf(allGames(), { all: true }).filter(function (x) { return x.id === game.setId; })[0] : null;
    var sc = S.score(game);
    var s = S.analyze([game]);
    var summary = shotSummary(s, [UI.stat('Score', String(sc.total))]);
    var tiles = summary.tiles, hitTiles = summary.hitTiles;

    var rows = [];
    S.walk(game).forEach(function (c) {
      rows.push({
        name: String(c.f * 10 + c.s), frame: c.f + 1, shot: c.s + 1, c: c,
      });
    });
    var columns = [
      { key: 'f', label: 'Fr', sortable: false, render: function (r) { return String(r.frame); } },
      { key: 'r', label: 'Pins left', sortable: false, className: 'col-name', render: function (r) {
        var c = r.c;
        return el('span', { class: 'sh-shotcell', title: S.describeShot({ fresh: c.fresh, before: c.before }, c.standing) }, [
          shotDeck(c), el('span', { class: 'sh-shotnote', text: shotNote(c) }),
        ]);
      } },
      { key: 'h', label: 'How', sortable: false, className: 'col-name', render: function (r) {
        var c = r.c;
        if (c.shot.hit) return S.HIT_LABELS[c.shot.hit];
        if (c.shot.miss) return 'Missed ' + c.shot.miss;
        return c.spare ? 'Made' : '—';
      } },
    ];
    /* A column of the same ball name says nothing. */
    var ballsInGame = {};
    rows.forEach(function (r) { ballsInGame[r.c.ball] = true; });
    if (Object.keys(ballsInGame).length > 1) {
      columns.push({ key: 'b', label: 'Ball', sortable: false, className: 'col-tight',
        render: function (r) {
          return el('span', { title: ballName(r.c.ball), 'aria-label': ballName(r.c.ball) }, thumb(r.c.ball, 'sm'));
        } });
    }

    var detail = [
      ['Date', UI.longDate(game.date)],
      ['Location', game.location || '—'],
      ['Oil pattern', game.pattern || '—'],
      ['Event', game.event ? game.event.charAt(0).toUpperCase() + game.event.slice(1) : '—'],
      ['Lane', game.lane || '—'],
      [S.ballsInGame(game).length > 1 ? 'Balls' : 'Ball', el('span', { class: 'sh-ballrow sh-wrap' },
        S.ballsInGame(game).reduce(function (acc, id, i) {
          if (i) acc.push(el('span', { class: 'sh-arrow', 'aria-hidden': 'true', text: '\u2192' }));
          acc.push(el('span', { class: 'sh-ballrow' }, [thumb(id, 'sm'), ballName(id)]));
          return acc;
        }, []))],
      S.switches(game).length ? ['Ball changes', S.switches(game).map(function (x) {
        return 'Frame ' + x.frame + ': ' + ballName(x.from) + ' \u2192 ' + ballName(x.to) + (x.role === 'spare' ? ' (spares)' : '');
      }).join('; ')] : null,
      game.notes ? ['Notes', game.notes] : null,
    ].filter(Boolean);

    var frameSelect = el('select', null, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
      return el('option', { value: String(n - 1) }, 'Frame ' + n);
    }));

    draw([
      head('Game: ' + sc.total, [setLabel(game), UI.shortDate(game.date), game.pattern].filter(Boolean).join(' · ')),
      subnav('games'),
      el('section', { class: 'card sh-cardwrap' }, [
        ballPics(game),
        badgeChips(game),
        scorecard(game, null, { editable: true }),
        hitKey(game),
        el('p', { class: 'sh-hint sh-tapnote', text: 'Tap a frame on the card to correct just that frame.' }),
      ]),
      UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [
        tiles,
        hitTiles,
        sharePanel('Share game scorecard', [game], 'game-' + (game.date || today())),
        mySet ? el('p', { class: 'sh-note sh-switch', text: mySet.complete
          ? 'Series complete: ' + mySet.total + ' (' + mySet.totals.join(' \u00b7 ') + ')'
          : setLabel(game) + ' bowled. Series so far: ' + mySet.total + '.' }) : null,
        el('div', { class: 'sh-actions' }, [
          el('a', { class: 'sh-btn is-primary', href: mySet && mySet.games.length < mySet.size ? '#/shots/new/' + mySet.id : '#/shots/new',
            text: mySet && mySet.games.length < mySet.size ? 'Bowl game ' + (mySet.games.length + 1) + ' of ' + mySet.size : 'Start a new series' }),
          mySet ? el('a', { class: 'sh-btn', href: '#/shots/series/' + mySet.id, text: 'See the series' }) : null,
        ]),
        S.switches(game).length ? el('p', { class: 'sh-note', text: 'A dot over a frame number on the card marks where the ball changed.' }) : null,
      ])),
      conditionsCard(game, mySet, detail),
      fixBallCard(game, mySet),
      UI.card('Shot by shot', null, UI.table({ columns: columns, rows: rows, state: null, onSort: function () {} })),
      UI.card('Fix or remove', null, el('div', { class: 'card-body sh-stack' }, [
        el('p', { class: 'sh-note', text: 'Entered one frame wrong? Tap it on the card above and enter just that frame again. To redo the whole rest of the game, re-bowl from a frame: that frame and everything after it is cleared and the game reopens.' }),
        el('div', { class: 'sh-actions' }, [
          field('From', frameSelect),
          button('Re-bowl from here', function () {
            if (!window.confirm('Clear frame ' + (Number(frameSelect.value) + 1) + ' onwards and reopen this game?')) return;
            var reopened = S.truncate(game, Number(frameSelect.value));
            reopened.status = 'open';
            saveGame(reopened).then(function () { ui.draft = null; rerender(); });
          }),
          mySet ? button('Remove from series', once(function () {
            if (!window.confirm('Take this game out of its series? It stays as a single game and the others are renumbered.')) return;
            return saveGames(S.leaveSet(seriesOf(game), game.id)).then(function () { backgroundSync(); rerender(); });
          })) : null,
          button('Delete game', once(function () {
            if (!window.confirm('Delete this game? This cannot be undone.')) return;
            return deleteGame(game).then(function () { location.hash = mySet && mySet.games.length > 1 ? '#/shots/series/' + mySet.id : '#/shots/games'; });
          }), 'danger'),
        ]),
      ])),
    ]);
  }

  /* ---------- stats ---------- */

  function clearGameFilters() {
    ui.gameFilters = { pattern: '', location: '', event: '', ball: '', period: 'all' };
    rerender();
  }

  /* Type, oil pattern, location, ball and period for the games list. Folded away like the Stats
     filters, with the summary line saying which are on. */
  function gamesFilterBox(pool) {
    var f = ui.gameFilters;
    var periods = { all: 'All time', 30: 'Last 30 days', 90: 'Last 90 days', 365: 'Last year' };
    var cap = function (e) { return e.charAt(0).toUpperCase() + e.slice(1); };
    var active = [f.event ? cap(f.event) : null, f.pattern, f.location, f.ball ? ballName(f.ball) : null, f.period !== 'all' ? periods[f.period] : null].filter(Boolean);
    var periodSelect = el('select', { onchange: function () { f.period = periodSelect.value; rerender(); } },
      ['all', '30', '90', '365'].map(function (p) { return el('option', { value: p, selected: f.period === p }, periods[p]); }));
    periodSelect.value = f.period;
    var grid = el('div', { class: 'sh-filters' }, [
      filterSelect('Type', 'event', S.EVENTS.filter(function (e) { return pool.some(function (g) { return g.event === e; }); }), cap, f),
      filterSelect('Oil pattern', 'pattern', S.distinct(pool, 'pattern'), null, f),
      filterSelect('Location', 'location', S.distinct(pool, 'location'), null, f),
      filterSelect('Ball', 'ball', S.ballsUsed(pool), ballName, f),
      el('div', { class: 'control-field' }, [el('span', { class: 'sh-label', text: 'Period' }), periodSelect]),
    ]);
    var box = el('details', { class: 'sh-filterbox' }, [
      el('summary', null, [
        el('span', { class: 'sh-filter-title', text: 'Filters' }),
        el('span', { class: 'sh-filter-active' + (active.length ? ' is-on' : ''), text: active.length ? active.join(' \u00b7 ') : 'none' }),
      ]),
      grid,
      active.length ? el('div', { class: 'sh-actions' }, button('Clear filters', clearGameFilters)) : null,
    ]);
    if (ui.gameFiltersOpen) box.setAttribute('open', '');
    box.addEventListener('toggle', function () { ui.gameFiltersOpen = box.open; });
    return box;
  }

  function periodRange(period) {
    if (period === 'all') return {};
    var d = new Date();
    d.setDate(d.getDate() - Number(period));
    return { from: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) };
  }

  function filterSelect(label, key, values, labelOf, state) {
    state = state || ui.filters;
    var select = el('select', {
      onchange: function () { state[key] = select.value; rerender(); },
    }, [el('option', { value: '' }, 'All')].concat(values.map(function (v) {
      return el('option', { value: v, selected: state[key] === v }, labelOf ? labelOf(v) : v);
    })));
    select.value = state[key];
    return el('div', { class: 'control-field' }, [el('span', { class: 'sh-label', text: label }), select]);
  }

  /* The filters fold away: the summary line says which are on, so a collapsed
     box still tells you what the numbers below are about. */
  function statsControls(pool, showBall) {
    var f = ui.filters;
    var periods = { all: 'All time', 30: 'Last 30 days', 90: 'Last 90 days', 365: 'Last year' };
    var active = [
      showBall && f.ball ? ballName(f.ball) : null, f.pattern, f.location,
      f.event ? f.event.charAt(0).toUpperCase() + f.event.slice(1) : null,
      f.period !== 'all' ? periods[f.period] : null,
    ].filter(Boolean);
    var grid = statsFilterGrid(pool, showBall);
    var box = el('details', { class: 'sh-filterbox' }, [
      el('summary', null, [
        el('span', { class: 'sh-filter-title', text: 'Filters' }),
        el('span', { class: 'sh-filter-active' + (active.length ? ' is-on' : ''), text: active.length ? active.join(' \u00b7 ') : 'none' }),
      ]),
      grid,
    ]);
    if (ui.filtersOpen) box.setAttribute('open', '');
    box.addEventListener('toggle', function () { ui.filtersOpen = box.open; });
    return box;
  }

  function statsFilterGrid(pool, showBall) {
    var f = ui.filters;
    return el('div', { class: 'sh-filters' }, [
      showBall ? filterSelect('Ball', 'ball', S.ballsUsed(pool), ballName) : null,
      filterSelect('Oil pattern', 'pattern', S.distinct(pool, 'pattern')),
      filterSelect('Location', 'location', S.distinct(pool, 'location')),
      filterSelect('Event', 'event', S.EVENTS, function (e) { return e.charAt(0).toUpperCase() + e.slice(1); }),
      (function () {
        var select = el('select', { onchange: function () { f.period = select.value; rerender(); } }, [
          ['all', 'All time'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last year'],
        ].map(function (p) { return el('option', { value: p[0], selected: f.period === p[0] }, p[1]); }));
        select.value = f.period;
        return el('div', { class: 'control-field' }, [el('span', { class: 'sh-label', text: 'Period' }), select]);
      })(),
    ].filter(Boolean));
  }

  /* Overview, Progress and Balls, all under the same filters. */
  function statsTabs() {
    var tab = ui.statsTab || 'overview';
    return el('div', { class: 'sh-chips sh-statstabs', role: 'group', 'aria-label': 'Stats views' }, [
      ['overview', 'Overview'], ['progress', 'Progress'], ['balls', 'Balls'], ['calendar', 'Calendar'],
    ].map(function (t) {
      return el('button', {
        type: 'button', class: 'sh-chip' + (tab === t[0] ? ' is-on' : ''), 'aria-pressed': tab === t[0] ? 'true' : 'false',
        onclick: function () { ui.statsTab = t[0]; rerender(); },
      }, t[1]);
    }));
  }

  var glance = null;
  function getGlance() {
    if (!glance) {
      glance = window.ShotsGlance.create({
        ui: ui, allGames: allGames, library: library, ballName: ballName, thumb: thumb, leaveDeck: leaveDeck, carryTile: carryTile, badgeCtx: badgeCtx,
        badgeIcons: badgeIcons, setBadgeChips: setBadgeChips, scorecard: scorecard, head: head, subnav: subnav, draw: draw,
        rerender: rerender, shareName: shareName, periodRange: periodRange, today: today,
      });
    }
    return glance;
  }

  var insights = null;
  function getInsights() {
    if (!insights) insights = window.ShotsInsights.create({ ballName: ballName, thumb: thumb, rerender: rerender, state: ui, today: today });
    return insights;
  }

  /* The deeper tabs: progress through time, and ball against ball. */
  function deepStatsPage(tab, pool) {
    var f = ui.filters;
    var base = { location: f.location, event: f.event };
    var range = periodRange(f.period);
    var scoped = S.filter(pool, Object.assign({}, base, range));
    var patterned = S.filter(pool, Object.assign({ pattern: f.pattern }, base, range));
    var cards;
    var games = f.ball ? patterned.filter(function (g) { return S.primaryBall(g) === f.ball; }) : patterned;
    if (tab === 'calendar') {
      cards = getGlance().calendarCards({ pool: games });
    } else if (tab === 'progress') {
      cards = [weeksCard(patterned, f.ball)].concat(getInsights().progress({ games: games }));
    } else {
      cards = getInsights().balls({ pool: pool, f: f, scoped: scoped, patterned: patterned });
    }
    draw([
      head('Stats', tab === 'progress' ? 'How you are improving' : tab === 'calendar' ? 'Every session, day by day' : 'Ball against ball, pattern by pattern'),
      subnav('stats'),
      UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [statsTabs(), statsControls(pool, tab === 'progress' || tab === 'calendar')])),
    ].concat(cards));
  }

  function statsPage() {
    var f = ui.filters;
    var pool = S.finished(allGames());
    if ((ui.statsTab || 'overview') !== 'overview') return deepStatsPage(ui.statsTab, pool);
    var filtered = S.filter(pool, Object.assign({ pattern: f.pattern, location: f.location, event: f.event }, periodRange(f.period)));
    var stats = S.analyze(filtered, { ball: f.ball || null });

    var controls = statsControls(pool, true);

    if (!stats.games && !stats.racks) {
      draw([
        head('Stats', 'Everything you record, sliced any way you like'),
        subnav('stats'),
        UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [statsTabs(), controls])),
        UI.card(null, null, UI.empty(pool.length ? 'No games match these filters.' : 'Finish a game and its statistics appear here.')),
      ]);
      return;
    }

    var h = stats.hits;
    var tiles = UI.statGrid([
      UI.stat('Games', String(stats.games)),
      UI.stat('Average', UI.avg(stats.average), 'Total pins over the games shown.'),
      UI.stat('High game', UI.num(stats.high)),
      UI.stat('Strike %', pct1(stats.strikePct), 'Strikes out of every first ball: ' + stats.strikes + ' of ' + stats.racks + '. A perfect game is twelve strikes in twelve.'),
      UI.stat('Spare %', pct1(stats.sparePct), 'Spares made out of the spare tries: ' + stats.spares + ' of ' + stats.attempts + '.'),
      UI.stat('Makeable spare %', pct1(stats.makeablePct), 'Spares made out of the tries that were not splits: ' + stats.makeable.made + ' of ' + stats.makeable.attempts + '. The ones you are expected to get.'),
      UI.stat('Pocket %', pct1(h.pocket.pct), 'Share of first balls that hit the pocket, of those where you recorded how it hit.'),
      UI.stat('Any pocket %', pct1(stats.inPocket.pct), 'Pocket, high and light together: ' + stats.inPocket.n + ' of ' + stats.hitsRecorded + ' recorded first balls. Brooklyn and other are left out.'),
      carryTile(stats),
      UI.stat('First-ball avg', UI.avg(stats.firstBallAvg), 'Pins knocked down by the first ball, on average. Ten is a strike.'),
      UI.stat('Opens / game', UI.avg(stats.opensPerGame), 'Frames where the spare was missed. Splits missed count.'),
      UI.stat('Clean games', stats.games ? stats.clean + ' of ' + stats.games : '—', 'Games with no open frame.'),
      UI.stat('200+ games', stats.games ? stats.over200 + ' of ' + stats.games : '—'),
      UI.stat('Best strike run', String(stats.bestStreak), 'Most strikes in a row, fill balls included. Three in a row is a turkey: ' + stats.streaks3 + ' so far.'),
      UI.stat('Splits', pct1(stats.splitPct), 'How often the first ball left a split.'),
      UI.stat('Strikes / game', UI.avg(stats.strikesPerGame), 'Strikes in an average game, fill balls included.'),
      UI.stat('Ball changes', stats.nights ? stats.nightsChanged + ' of ' + stats.nights : '\u2014', 'Nights you changed balls: ' + stats.changesBetween + (stats.changesBetween === 1 ? ' change' : ' changes') + ' between games and ' + stats.changesWithin + ' partway through a game.'),
    ]);

    /* first-ball hits */
    var hitRows = S.HITS.filter(function (k) { return h[k].n; }).map(function (k) {
      return { name: S.HIT_LABELS[k], key: k, hit: h[k] };
    });
    var hitTableRows = hitRows.length ? hitRows.concat([{ name: 'Any pocket', key: 'any', hit: stats.inPocket }]) : hitRows;
    var hitBars = hitRows.map(function (r) {
      return { label: r.name, value: (r.hit.pct || 0) * 100, display: pct(r.hit.pct),
        title: r.name + ': ' + r.hit.n + ' shots, ' + pct(r.hit.strikePct) + ' were strikes' };
    });
    var hitCard = UI.card('How the first ball hits', stats.hitsRecorded + ' of ' + plural(stats.racks, 'first ball') + ' recorded',
      stats.hitsRecorded ? el('div', null, [
        el('div', { class: 'card-body' }, Charts.bars({ rows: hitBars })),
        UI.table({
          columns: [
            { key: 'n', label: 'Hit', sortable: false, className: 'col-name', render: function (r) { return r.name; } },
            { key: 'c', label: 'Shots', sortable: false, render: function (r) { return String(r.hit.n); } },
            { key: 'p', label: 'Share', sortable: false, render: function (r) { return pct(r.hit.pct); } },
            { key: 's', label: 'Strike %', sortable: false, className: 'num-strong', render: function (r) { return pct(r.hit.strikePct); } },
            { key: 'a', label: 'Avg pins', sortable: false, render: function (r) { return UI.avg(r.hit.avgPins); } },
          ], rows: hitTableRows, state: null, onSort: function () {},
        }),
      ]) : UI.empty('No first balls recorded yet.'),
      'Where the ball met the pins, and what it did to them. Any pocket is pocket, high and light together. Strike % is the share of that kind of hit that carried for a strike, so a low number on pocket hits means carry, not accuracy.' +
        ' Only first balls where you chose a hit are counted here, so the more you record, the more this tells you.');

    /* spares */
    function spareRow(name, b) {
      return { name: name, b: b };
    }
    var spareRows = [
      spareRow('Single pin', stats.single),
      spareRow('Several pins', stats.cluster),
      spareRow('Splits', stats.split),
      spareRow('Makeable (no splits)', {
        attempts: stats.makeable.attempts, made: stats.makeable.made, pct: stats.makeablePct,
        left: stats.single.left + stats.cluster.left, right: stats.single.right + stats.cluster.right,
      }),
      spareRow('All spare tries', {
        attempts: stats.attempts, made: stats.spares, pct: stats.sparePct,
        left: stats.misses.left, right: stats.misses.right,
      }),
    ];
    var spareCard = UI.card('Spares', stats.attempts + (stats.attempts === 1 ? ' try' : ' tries'),
      stats.attempts ? el('div', null, [
        UI.table({
          columns: [
            { key: 'n', label: 'Leave', sortable: false, className: 'col-name', render: function (r) { return r.name; } },
            { key: 't', label: 'Tries', sortable: false, render: function (r) { return String(r.b.attempts); } },
            { key: 'm', label: 'Made', sortable: false, render: function (r) { return String(r.b.made); } },
            { key: 'p', label: 'Spare %', sortable: false, className: 'num-strong', render: function (r) { return pct(r.b.pct); } },
            { key: 'l', label: 'Missed left', sortable: false, render: function (r) { return String(r.b.left); } },
            { key: 'r', label: 'Missed right', sortable: false, render: function (r) { return String(r.b.right); } },
          ], rows: spareRows, state: null, onSort: function () {},
        }),
        el('p', { class: 'sh-note sh-pad', text: stats.misses.total
          ? 'Of ' + plural(stats.misses.total, 'missed spare') + ' where you said which way: ' + pct(stats.misses.leftPct) + ' left, ' + pct(stats.misses.rightPct) + ' right.'
          : 'Say which way each missed spare went and a left/right pattern shows up here.' }),
      ]) : UI.empty('No spare tries yet.'),
      'Spare tries split by how hard the leave is. Left and right say which side of the pin the ball went when you missed.');

    /* leaves */
    var leaves = stats.leaves;
    var shown = ui.allLeaves ? leaves : leaves.slice(0, 10);
    var leaveCard = UI.card('Leaves', plural(leaves.length, 'different leave'),
      leaves.length ? el('div', null, [
        UI.table({
          columns: [
            { key: 'n', label: 'Leave', sortable: false, className: 'col-name', render: function (r) { return leaveDeck(r.key, r.label); } },
            { key: 's', label: 'Seen', sortable: false, render: function (r) { return String(r.seen); } },
            { key: 'a', label: 'Tries', sortable: false, render: function (r) { return String(r.attempts); } },
            { key: 'm', label: 'Made', sortable: false, render: function (r) { return String(r.made); } },
            { key: 'p', label: 'Spare %', sortable: false, className: 'num-strong', render: function (r) { return pct(r.pct); } },
            { key: 'l', label: 'L', sortable: false, render: function (r) { return String(r.left); } },
            { key: 'r', label: 'R', sortable: false, render: function (r) { return String(r.right); } },
          ], rows: shown, state: null, onSort: function () {},
        }),
        leaves.length > 10 ? el('div', { class: 'sh-pad' }, button(ui.allLeaves ? 'Show fewer' : 'Show all ' + leaves.length, function () {
          ui.allLeaves = !ui.allLeaves; rerender();
        })) : null,
      ]) : UI.empty('No leaves yet: every first ball so far was a strike.'),
      'Every pin combination the first ball left, how often, and how often you picked it up. L and R are the misses to each side.');

    /* by frame */
    var overall = stats.strikePct == null ? null : stats.strikePct * 100;
    var frameChart = Charts.columns({
      points: stats.byFrame.filter(function (x) { return x.racks; }).map(function (x) {
        return { label: 'Frame ' + x.frame, axis: String(x.frame), value: (x.pct || 0) * 100,
          caption: x.strikes + ' strikes in ' + plural(x.racks, 'first ball') };
      }),
      reference: overall == null ? null : { value: overall, label: 'overall ' + overall.toFixed(0) + '%' },
      format: function (v) { return v.toFixed(0) + '%'; },
      formatAxis: function (v) { return v + '%'; },
      keys: { above: 'Above your overall strike %', below: 'Below your overall strike %' },
      referenceName: 'your overall',
      domain: [0, 100],
      label: 'Strike percentage by frame',
    });

    /* trend */
    var ordered = S.filter(pool, Object.assign({ pattern: f.pattern, location: f.location, event: f.event }, periodRange(f.period)))
      .filter(function (g) { return !f.ball || S.primaryBall(g) === f.ball; })
      .sort(function (a, b) { return (a.date || '').localeCompare(b.date || '') || (a.createdAt || '').localeCompare(b.createdAt || ''); });
    var limit = [30, 60, 90].indexOf(ui.scoreLimit) === -1 ? 30 : ui.scoreLimit;
    var shown = ordered.slice(-limit);
    var setNo = {};
    S.setsOf(pool, { all: true }).forEach(function (st) { st.games.forEach(function (g, i) { setNo[g.id] = { n: i + 1, of: st.games.length, solo: st.standalone }; }); });
    var trend = Charts.line({
      points: shown.map(function (g) {
        var pos = setNo[g.id];
        return { label: UI.shortDate(g.date) + (g.pattern ? ' · ' + g.pattern : ''), axis: UI.shortDate(g.date),
          value: S.score(g).total, group: g.setId || g.id,
          caption: [pos && !pos.solo ? 'game ' + pos.n + ' of ' + pos.of : null, ballNames(g)].filter(Boolean).join(' · ') };
      }),
      reference: stats.average == null ? null : { value: stats.average, label: 'avg ' + UI.avg(stats.average) },
      label: 'Game scores over time, each series of games in its own colour',
    });
    var scoreChips = ordered.length > 30 ? el('div', { class: 'sh-chips is-inline', role: 'group', 'aria-label': 'How many games to show' }, [30, 60, 90].map(function (n) {
      return el('button', { type: 'button', class: 'sh-chip' + (limit === n ? ' is-on' : ''), 'aria-pressed': limit === n ? 'true' : 'false',
        onclick: function () { ui.scoreLimit = n; rerender(); } }, 'Last ' + n);
    })) : null;
    var scoreHint = (ordered.length > shown.length ? 'Last ' + shown.length + ' of ' + ordered.length + ' games' : 'Every game, in order') + ' \u00b7 games of a series share a colour';

    draw([
      head('Stats', plural(stats.games, 'game') + (f.ball ? ' with ' + ballName(f.ball) : '')),
      subnav('stats'),
      UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [statsTabs(), controls])),
      UI.card(null, null, el('div', { class: 'card-body' }, tiles)),
      streakCard(stats),
      seriesCard(filtered, f.ball),
      compareCard(filtered),
      hitCard,
      spareCard,
      UI.card('Strike % by frame', 'Do you start strong or fade?', el('div', { class: 'card-body' }, frameChart)),
      leaveCard,
      UI.card('Scores', scoreHint, el('div', { class: 'card-body' }, [scoreChips, trend])),
    ]);
  }

  /* The last twelve weeks: average score, strikes and makeable spares per game,
     on one chart. Different units, so each is indexed to its own 12-week
     average; hovering a week shows the real numbers, and the table has them all. */
  function weeksCard(games, ballFilter) {
    var pool = ballFilter ? games.filter(function (g) { return S.primaryBall(g) === ballFilter; }) : games;
    var w = S.weekly(pool, { weeks: 12, today: today() });
    if (!w.window.games) {
      return UI.card('Last 12 weeks', null, UI.empty('No finished games in the last twelve weeks' + (ballFilter ? ' with this ball' : '') + '.'));
    }
    var measures = [
      { key: 's1', name: 'Average score', short: 'avg score', field: 'average', digits: 0 },
      { key: 's2', name: 'Strikes per game', short: 'strikes / game', field: 'strikesPerGame', digits: 1 },
      { key: 's3', name: 'Makeable spares per game', short: 'makeable spares / game', field: 'makeablePerGame', digits: 1 },
    ];
    var series = measures.map(function (m) {
      var base = w.window[m.field];
      var latest = null;
      var values = w.weeks.map(function (x) {
        var v = x[m.field];
        if (v != null) latest = v;
        return v == null || !base ? null : v / base * 100;
      });
      return {
        key: m.key, name: m.name, short: m.short, values: values,
        actual: w.weeks.map(function (x) { return x[m.field] == null ? null : x[m.field].toFixed(m.digits); }),
        change: values.map(function (v) { return v == null ? null : (v >= 100 ? '+' : '\u2212') + Math.abs(Math.round(v - 100)) + '%'; }),
        end: latest == null ? null : latest.toFixed(m.digits),
      };
    });
    var chart = Charts.multiline({
      xs: w.weeks.map(function (x) {
        return { axis: UI.shortDate(x.start), label: 'Week of ' + UI.shortDate(x.start), note: x.games ? plural(x.games, 'game') : '' };
      }),
      series: series,
      reference: { value: 100, label: '12-week average (100)' },
      label: 'Average score, strikes and makeable spares per game, by week',
    });

    var rows = w.weeks.filter(function (x) { return x.games; }).map(function (x) {
      return { name: UI.shortDate(x.start), x: x };
    }).concat([{ name: '12-week average', x: w.window, total: true }]);
    var table = UI.table({
      columns: [
        { key: 'w', label: 'Week of', sortable: false, className: 'col-name', render: function (r) { return r.total ? el('strong', { text: r.name }) : r.name; } },
        { key: 'g', label: 'Games', sortable: false, render: function (r) { return String(r.x.games); } },
        { key: 'a', label: 'Avg', sortable: false, className: 'num-strong', render: function (r) { return UI.avg(r.x.average); } },
        { key: 's', label: 'Strikes', sortable: false, render: function (r) { return UI.avg(r.x.strikesPerGame); } },
        { key: 'm', label: 'Makeable', sortable: false, render: function (r) { return UI.avg(r.x.makeablePerGame); } },
      ], rows: rows, state: null, onSort: function () {},
    });
    return UI.card('Last 12 weeks', plural(w.window.games, 'game') + ', by week',
      el('div', null, [
        el('div', { class: 'card-body sh-stack' }, [
          chart,
          el('p', { class: 'sh-note', text: 'Score, strikes and makeable spares are different sizes, so each line is shown against its own 12-week average (the dashed 100). Above the line is a better week than usual. Hover or tap a week for the real numbers.' }),
        ]),
        el('details', { class: 'sh-details' }, [el('summary', { text: 'Show the numbers' }), table]),
      ]),
      'Makeable spares are spares made on leaves that are not splits. A week with no games is skipped. Only finished games count, and the filters above apply.');
  }

  /* Strike streaks: how long they run, how often, and whether a strike makes the next more likely. */
  function streakCard(stats) {
    if (!stats.racks) return null;
    var table = S.streakTable(stats);
    var withTurkey = stats.runGames.filter(function (n) { return n >= 3; }).length;
    var tiles = UI.statGrid([
      UI.stat('Longest streak', String(stats.bestStreak), 'Most strikes in a row, fill balls included.'),
      UI.stat('Turkeys or better', String(stats.streaks3), 'Runs of three or more strikes in a row. A long run counts once.'),
      UI.stat('Games with one', stats.games ? withTurkey + ' of ' + stats.games : '\u2014', 'Games with at least one run of three or more.'),
      UI.stat('How often', withTurkey ? '1 game in ' + UI.avg(stats.games / withTurkey) : '\u2014', 'A game with a turkey or better comes round about this often.'),
      UI.stat('Strike after a strike', pct1(stats.afterStrike.pct), stats.afterStrike.strikes + ' of ' + stats.afterStrike.n + ' first balls that followed a strike.'),
      UI.stat('Strike after anything else', pct1(stats.afterOther.pct), stats.afterOther.strikes + ' of ' + stats.afterOther.n + ' first balls that followed a spare or an open frame.'),
    ]);
    if (!table.length) {
      return UI.card('Strike streaks', 'None yet', el('div', null, [el('div', { class: 'card-body' }, tiles), UI.empty('Two strikes in a row start a streak. They will show up here.')]));
    }
    var top = table[table.length - 1].length;
    var points = [];
    for (var n = 2; n <= top; n++) {
      var row = table.filter(function (r) { return r.length === n; })[0];
      points.push({ label: row ? row.name + (n >= 3 ? ' (' + n + ')' : '') : n + ' in a row', axis: String(n),
        value: row ? row.times : 0, caption: row ? plural(row.games, 'game') + ' had one' : 'never' });
    }
    var tableUi = UI.table({
      columns: [
        { key: 'n', label: 'Streak', sortable: false, className: 'col-name', render: function (r) { return r.length + ' \u00b7 ' + r.name; } },
        { key: 't', label: 'Times', sortable: false, className: 'num-strong', render: function (r) { return String(r.times); } },
        { key: 'a', label: 'Or longer', sortable: false, render: function (r) { return String(r.atLeast); } },
        { key: 'g', label: 'Games', sortable: false, render: function (r) { return String(r.games); } },
        { key: 'o', label: 'How often', sortable: false, render: function (r) { return r.oneIn ? '1 in ' + UI.avg(r.oneIn) : '\u2014'; } },
      ], rows: table, state: null, onSort: function () {},
    });
    var streakNote = stats.afterStrike.n >= 10 && stats.afterOther.n >= 10 && stats.afterStrike.pct != null && stats.afterOther.pct != null
      ? (stats.afterStrike.pct > stats.afterOther.pct + 0.03
          ? 'After a strike you strike again ' + pct(stats.afterStrike.pct) + ' of the time, against ' + pct(stats.afterOther.pct) + ' after anything else: you do carry momentum.'
          : stats.afterStrike.pct < stats.afterOther.pct - 0.03
            ? 'After a strike you strike again ' + pct(stats.afterStrike.pct) + ' of the time, against ' + pct(stats.afterOther.pct) + ' after anything else. Streaks come from the lane, not from momentum.'
            : 'After a strike you strike again ' + pct(stats.afterStrike.pct) + ' of the time, about the same as after anything else (' + pct(stats.afterOther.pct) + '). Streaks here are what chance predicts.')
      : 'Once there are a few more games, this compares how often a strike follows a strike with how often it follows anything else.';
    return UI.card('Strike streaks', plural(stats.runs.length, 'streak') + ' of two or more',
      el('div', null, [
        el('div', { class: 'card-body sh-stack' }, [
          tiles,
          Charts.columns({
            points: points, label: 'Strike streaks by length', integerTicks: true,
            format: function (v) { return String(Math.round(v)); }, formatAxis: function (v) { return String(Math.round(v)); },
          }),
          el('p', { class: 'sh-note', text: streakNote }),
        ]),
        tableUi,
      ]),
      'A streak is strikes in a row, counted from the first strike to the last, fill balls in the tenth included. A run of five counts once, as a five. "Or longer" adds up everything at least that long. Three or more is a hot streak and earns the flame on a scorecard.');
  }

  /* Later games of a set that carry a different date from the first game. */
  function tidyPage() {
    var found = S.dateMismatches(library().games);
    var off = ui.tidyOff || (ui.tidyOff = {});
    var nodes = [head('Tidy up dates', 'Games that disagree with their series'), subnav('games')];
    if (ui.tidyDone != null) {
      nodes.push(UI.card('Fixed', null, el('div', { class: 'card-body sh-stack' }, [
        el('p', { class: 'sh-verdict', text: plural(ui.tidyDone, 'game') + ' moved to the date of their series.' }),
        el('div', { class: 'sh-actions' }, el('a', { class: 'sh-btn is-primary', href: '#/shots/games', text: 'Back to games' })),
      ])));
    }
    if (!found.length) {
      if (ui.tidyDone == null) nodes.push(UI.card('Nothing to fix', null, el('p', { class: 'sh-note sh-pad', text: 'Every game in a series has the same date as the first game of that series.' })));
      return draw(nodes);
    }
    var rows = found.map(function (m) {
      var box = el('input', { type: 'checkbox' });
      box.checked = !off[m.game.id];
      box.addEventListener('change', function () { off[m.game.id] = !box.checked; countLabel(); });
      return el('label', { class: 'sh-check sh-tidyrow' }, [box, el('span', null, [
        el('strong', { text: UI.shortDate(m.to) + ' series, game ' + m.gameNo }),
        el('span', { class: 'sh-hint', text: ' is dated ' + UI.shortDate(m.from) + '. Move it to ' + UI.shortDate(m.to) + (m.game.status === 'done' ? ' (scored ' + S.score(m.game).total + ')' : ' (still open)') + '.' }),
      ])]);
    });
    var go = button('', once(function () {
      var chosen = found.filter(function (m) { return !off[m.game.id]; });
      if (!chosen.length) return;
      var changed = chosen.map(function (m) { var g = JSON.parse(JSON.stringify(m.game)); g.date = m.to; return g; });
      return saveGames(changed).then(function () { ui.tidyOff = {}; ui.tidyDone = chosen.length; backgroundSync(); rerender(); });
    }), 'primary');
    function countLabel() {
      var n = found.filter(function (m) { return !off[m.game.id]; }).length;
      go.textContent = 'Fix ' + plural(n, 'date');
      go.disabled = n === 0;
    }
    countLabel();
    nodes.push(UI.card('Dates to fix', plural(found.length, 'game'), el('div', { class: 'card-body sh-stack' }, [
      el('p', { class: 'sh-note', text: 'A series is one night, so its games should share the first game\u2019s date. An old bug gave later games the day they were entered. Untick any that really were bowled on another day.' }),
      el('div', { class: 'sh-stack' }, rows),
      el('div', { class: 'sh-actions' }, [go]),
    ])));
    draw(nodes);
  }

  /* Games bowled together, measured together. */
  function seriesCard(games, ballFilter) {
    var sets = S.setsOf(games).filter(function (x) { return !ballFilter || S.setBall(x) === ballFilter; });
    var sizes = S.seriesSizes(sets);
    /* A series only compares with series of its own length: show one length at a time (the usual one
       to start with), or every set scaled to three games. */
    var view = ui.seriesView;
    var scaled = view === 'all' && sizes.length > 1;
    var size = sizes.length ? (sizes.filter(function (x) { return x.size === view; })[0] || sizes[0]).size : 3;
    var ser = S.seriesStats(sets, scaled ? { perGames: 3 } : { size: size });
    var lengthChips = sizes.length > 1 ? el('div', { class: 'sh-chips is-inline sh-pad', role: 'group', 'aria-label': 'Length of the series' },
      sizes.slice().sort(function (a, b) { return a.size - b.size; }).map(function (x) {
        var on = !scaled && x.size === size;
        return el('button', { type: 'button', class: 'sh-chip' + (on ? ' is-on' : ''), 'aria-pressed': on ? 'true' : 'false',
          onclick: function () { ui.seriesView = x.size; rerender(); } }, x.size + ' games \u00b7 ' + x.count);
      }).concat([el('button', { type: 'button', class: 'sh-chip' + (scaled ? ' is-on' : ''), 'aria-pressed': scaled ? 'true' : 'false',
        onclick: function () { ui.seriesView = 'all'; rerender(); } }, 'All, per 3 games')])) : null;
    if (!ser.count) {
      return UI.card('Series', 'Games bowled together', UI.empty(
        ser.slots.length ? 'Finish every game of a series and its figures appear here.' : 'Start a game as part of a series to see its figures.'));
    }
    var tiles = UI.statGrid([
      UI.stat('Series bowled', String(ser.count)),
      UI.stat('Average series', UI.num(ser.average), 'The total of a series, averaged over every complete series shown' + (scaled ? ', each scaled to three games (a 4-game series is its total times 3/4)' : (sizes.length > 1 ? ', of ' + size + ' games' : '')) + '. Only series with every game bowled count.'),
      UI.stat('High series', UI.num(ser.high)),
      UI.stat('Low series', UI.num(ser.low)),
      UI.stat('600+ series', String(ser.over600), 'Series averaging 200 or more a game, which is 600 over three.'),
      UI.stat('700+ series', String(ser.over700), 'Series averaging 233 or more a game, which is 700 over three.'),
      UI.stat('Game to game', UI.avg(ser.spread, 0) + ' pins', 'How far apart your best and worst game of a series are, on average. Smaller is steadier.'),
      UI.stat('Finish vs start', (ser.fade > 0 ? '+' : '') + UI.avg(ser.fade, 0), 'Your last game of a series against your first, on average. Positive means you finish stronger.'),
    ]);
    var slotRows = ser.slots.map(function (x) { return { name: 'Game ' + x.slot, x: x }; });
    var slotTable = UI.table({
      columns: [
        { key: 'n', label: 'Place in series', sortable: false, className: 'col-name', render: function (r) { return r.name; } },
        { key: 'g', label: 'Games', sortable: false, render: function (r) { return String(r.x.games); } },
        { key: 'a', label: 'Avg', sortable: false, className: 'num-strong', render: function (r) { return UI.avg(r.x.average); } },
        { key: 'h', label: 'High', sortable: false, render: function (r) { return UI.num(r.x.high); } },
        { key: 's', label: 'Strike %', sortable: false, render: function (r) { return pct(r.x.strikePct); } },
        { key: 'p', label: 'Spare %', sortable: false, render: function (r) { return pct(r.x.sparePct); } },
      ], rows: slotRows, state: null, onSort: function () {},
    });
    var trend = Charts.line({
      points: ser.sets.map(function (x) {
        return { label: UI.shortDate(x.date) + (x.pattern ? ' \u00b7 ' + x.pattern : ''), axis: UI.shortDate(x.date),
          value: x.total, caption: x.totals.join(' \u00b7 ') + (x.scaledFrom ? ' \u00b7 ' + x.rawTotal + ' over ' + x.scaledFrom + ' games' : '') };
      }),
      reference: { value: ser.average, label: 'avg ' + UI.num(ser.average) },
      label: 'Series over time',
    });
    return UI.card('Series', scaled ? nSeries(ser.count) + ', each scaled to 3 games' : nSeries(ser.count) + ' of ' + size + ' games bowled together',
      el('div', null, [
        lengthChips,
        el('div', { class: 'card-body' }, tiles),
        slotTable,
        ser.sets.length > 1 ? el('div', { class: 'card-body' }, trend) : null,
      ]),
      'Games bowled in one sitting, added up. A series only counts once every game in it is bowled, so a half-finished night never pulls the average down. Series of different lengths are never mixed: pick a length, or put them all on a per-3-games scale. The table shows whether you start strong or tire as the night goes on.');
  }

  function compareCard(games) {
    var dims = [['ball', 'Ball'], ['pattern', 'Oil pattern'], ['location', 'Location'], ['lane', 'Lane'], ['event', 'Event']];
    var picker = el('div', { class: 'sh-chips sh-pad', role: 'group', 'aria-label': 'Compare by' }, dims.map(function (d) {
      return el('button', {
        type: 'button', class: 'sh-chip' + (ui.compareBy === d[0] ? ' is-on' : ''),
        'aria-pressed': ui.compareBy === d[0] ? 'true' : 'false',
        onclick: function () { ui.compareBy = d[0]; ui.compareState = { key: 'games', dir: 'desc' }; rerender(); },
      }, d[1]);
    }));

    var rows = S.compare(games, ui.compareBy, ballName).map(function (r) {
      return { name: r.label, key: r.key, s: r.stats, series: r.series };
    });
    function col(key, label, get, render, opts) {
      return Object.assign({ key: key, label: label, value: get, render: render }, opts || {});
    }
    var columns = [
      col('name', ui.compareBy === 'ball' ? 'Ball' : dims.filter(function (d) { return d[0] === ui.compareBy; })[0][1],
        function (r) { return r.name; }, function (r) {
          return ui.compareBy === 'ball'
            ? el('span', { class: 'sh-ballrow' }, [thumb(r.key, 'sm'), r.name])
            : r.name;
        }, { className: 'col-name', defaultDir: 'asc' }),
      col('games', 'Games', function (r) { return r.s.games; }, function (r) { return String(r.s.games); }),
      col('avg', 'Avg', function (r) { return r.s.average; }, function (r) { return UI.avg(r.s.average); }, { className: 'num-strong' }),
      col('high', 'High', function (r) { return r.s.high; }, function (r) { return UI.num(r.s.high); }),
      col('strike', 'Strike %', function (r) { return r.s.strikePct; }, function (r) { return pct(r.s.strikePct); }),
      col('spare', 'Spare %', function (r) { return r.s.sparePct; }, function (r) { return pct(r.s.sparePct); }),
      col('makeable', 'Makeable %', function (r) { return r.s.makeablePct; }, function (r) { return pct(r.s.makeablePct); }),
      col('anypocket', 'Any pocket', function (r) { return r.s.inPocket.pct; }, function (r) { return pct(r.s.inPocket.pct); }, { optional: true }),
      col('pocket', 'Pocket', function (r) { return r.s.hits.pocket.pct; }, function (r) { return pct(r.s.hits.pocket.pct); }, { optional: true }),
      col('high%', 'High', function (r) { return r.s.hits.high.pct; }, function (r) { return pct(r.s.hits.high.pct); }, { optional: true }),
      col('light', 'Light', function (r) { return r.s.hits.light.pct; }, function (r) { return pct(r.s.hits.light.pct); }, { optional: true }),
      col('brooklyn', 'Brooklyn', function (r) { return r.s.hits.brooklyn.pct; }, function (r) { return pct(r.s.hits.brooklyn.pct); }, { optional: true }),
      col('fb', '1st ball', function (r) { return r.s.firstBallAvg; }, function (r) { return UI.avg(r.s.firstBallAvg); }, { optional: true }),
      col('opens', 'Opens/g', function (r) { return r.s.opensPerGame; }, function (r) { return UI.avg(r.s.opensPerGame); }, { optional: true }),
      col('series', 'Avg series', function (r) { return r.series && r.series.count ? r.series.average : null; },
        function (r) { return r.series && r.series.count ? UI.num(r.series.average) : '\u2014'; }, { optional: true }),
      col('hs', 'High series', function (r) { return r.series && r.series.count ? r.series.high : null; },
        function (r) { return r.series && r.series.count ? UI.num(r.series.high) : '\u2014'; }, { optional: true }),
    ];
    return UI.card('Compare', 'Pocket, high, light and Brooklyn are shares of first balls',
      el('div', null, [picker, rows.length
        ? UI.table({ columns: columns, rows: rows, state: ui.compareState, onSort: rerender })
        : UI.empty('Nothing to compare yet.')]),
      'The same numbers for each ball, oil pattern, location, lane or event. Ball rows count the shots thrown with that ball: first balls on the strike ball, spare tries on the spare ball. Averages and highs are for games bowled mostly with it, meaning it threw the most first balls; a game where you switched counts toward one ball only.');
  }

  /* ---------- arsenal ---------- */

  /* A ball's specs as small labelled facts. */
  function specChips(b) {
    var facts = window.BallSpecs.facts(b.specs);
    if (!facts.length) return null;
    return el('dl', { class: 'sh-specs' }, facts.map(function (f) {
      return el('div', { class: 'sh-spec' }, [el('dt', { text: f[0] }), el('dd', { text: f[1] })]);
    }));
  }

  /* Every ball's specs in one table. */
  function specsCard(balls) {
    var withSpecs = balls.filter(function (b) { return window.BallSpecs.has(b.specs); });
    if (!withSpecs.length) return null;
    function v(b, k, fmt) { var x = (b.specs || {})[k]; return x == null || x === '' ? el('span', { class: 'muted', text: '\u2014' }) : (fmt ? fmt(x) : String(x)); }
    return UI.card('Specs side by side', plural(withSpecs.length, 'ball') + ' with specs',
      UI.table({
        columns: [
          { key: 'n', label: 'Ball', sortable: false, className: 'col-name', render: function (b) { return el('span', { class: 'sh-ballrow' }, [thumb(b.id, 'sm'), b.name]); } },
          { key: 'w', label: 'Wt', sortable: false, render: function (b) { return v(b, 'weight', function (x) { return x + ' lb'; }); } },
          { key: 'c', label: 'Core', sortable: false, render: function (b) { return v(b, 'core', function (x) { return x === 'asym' ? 'Asym' : 'Sym'; }); } },
          { key: 'r', label: 'RG', sortable: false, className: 'num-strong', render: function (b) { return v(b, 'rg', function (x) { return x.toFixed(3).replace(/0$/, ''); }); } },
          { key: 'd', label: 'Diff', sortable: false, render: function (b) { return v(b, 'diff', function (x) { return x.toFixed(3); }); } },
          { key: 'i', label: 'Int diff', sortable: false, render: function (b) { return v(b, 'intDiff', function (x) { return x.toFixed(3); }); } },
          { key: 'cs', label: 'Cover', sortable: false, className: 'col-name', render: function (b) { return v(b, 'coverstock'); } },
          { key: 'f', label: 'Finish', sortable: false, className: 'col-name', render: function (b) { return v(b, 'finish'); } },
        ], rows: withSpecs, state: null, onSort: function () {},
      }),
      'Weight, core type, RG (how early the ball revs up), differential (how much it can flare) and, on asymmetric cores, the intermediate differential. Factory figures change a little with ball weight, so check them against your own ball.');
  }

  function arsenalPage() {
    var pool = S.finished(allGames());
    var balls = library().balls.filter(function (b) { return !b.deleted; });
    var stats = {};
    balls.forEach(function (b) { stats[b.id] = S.analyze(pool, { ball: b.id }); });

    var name = el('input', { type: 'text', placeholder: 'e.g. Storm Bionic', autocapitalize: 'words', required: true });
    var notes = el('input', { type: 'text', placeholder: 'Weight, coverstock, surface (optional)' });
    var photo = photoField(null);
    var addSpecs = specFields(null, name);
    var err = errorLine();
    var add = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        if (!name.value.trim()) return showError(err, 'Give the ball a name.');
        var cleaned = addSpecs.value();
        if (cleaned.problems.length) return showError(err, cleaned.problems.join('. ') + '.');
        var image = photo.value();
        getVault().commit(function (lib) {
          var ball = { id: uid('b'), name: name.value.trim(), notes: notes.value.trim(), updatedAt: now() };
          if (image) ball.image = image;
          if (window.BallSpecs.has(cleaned.specs)) ball.specs = cleaned.specs;
          lib.balls.push(ball);
        }).then(rerender, function (ex) { showError(err, ex.message); });
      },
    }, [
      el('div', { class: 'sh-grid' }, [field('Ball', name), field('Notes', notes)]),
      addSpecs.node,
      photo.node,
      err,
      el('div', { class: 'sh-actions' }, el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Add to arsenal' })),
    ]);

    function update(id, change) {
      return getVault().commit(function (lib) {
        var b = lib.balls.filter(function (x) { return x.id === id; })[0];
        if (b) { change(b); b.updatedAt = now(); }
      }).then(rerender);
    }

    var list = balls.length ? el('div', { class: 'sh-balls' }, balls.map(function (b) {
      var s = stats[b.id];
      if (ui.editingBall === b.id) {
        var n = el('input', { type: 'text', value: b.name });
        var m = el('input', { type: 'text', value: b.notes || '' });
        var pic = photoField(b.image || null);
        var editSpecs = specFields(b.specs || null, n);
        var editErr = errorLine();
        return el('div', { class: 'sh-ball is-editing' }, [
          el('div', { class: 'sh-stack' }, [
            el('div', { class: 'sh-grid' }, [field('Name', n), field('Notes', m)]),
            editSpecs.node,
            pic.node,
            editErr,
            el('div', { class: 'sh-actions' }, [
              button('Save', function () {
                if (!n.value.trim()) return;
                var cleaned = editSpecs.value();
                if (cleaned.problems.length) return showError(editErr, cleaned.problems.join('. ') + '.');
                var image = pic.value();
                ui.editingBall = null;
                update(b.id, function (x) {
                  x.name = n.value.trim();
                  x.notes = m.value.trim();
                  if (image === null) delete x.image; else if (image) x.image = image;
                  if (window.BallSpecs.has(cleaned.specs)) x.specs = cleaned.specs; else delete x.specs;
                });
              }, 'primary'),
              button('Cancel', function () { ui.editingBall = null; rerender(); }),
            ]),
          ]),
        ]);
      }
      return el('div', { class: 'sh-ball' + (b.retired ? ' is-retired' : '') }, [
        thumb(b.id),
        el('div', { class: 'sh-ball-main' }, [
          el('strong', { text: b.name }),
          specChips(b),
          b.notes ? el('span', { class: 'sh-hint', text: b.notes }) : null,
          el('span', { class: 'sh-hint', text: s.racks
            ? plural(s.games, 'game') + ' as main ball · strike ' + pct(s.strikePct) + ' · spare ' + pct(s.sparePct) + (s.average != null ? ' · avg ' + UI.avg(s.average) : '')
            : 'Not used yet' }),
        ]),
        el('div', { class: 'sh-actions' }, [
          button('Edit', function () { ui.editingBall = b.id; rerender(); }),
          button(b.retired ? 'Bring back' : 'Retire', function () { update(b.id, function (x) { x.retired = !x.retired; }); }),
        ]),
      ]);
    })) : UI.empty('Nothing here yet. Add the balls in your bag.');

    draw([
      head('Arsenal', 'Everything you bowl with'),
      subnav('arsenal'),
      UI.card('Your arsenal', 'Retiring a ball hides it from the pickers but keeps its history', el('div', { class: 'card-body sh-stack' }, [list])),
      specsCard(balls),
      reportCard(pool),
      UI.card('Add to your arsenal', null, el('div', { class: 'card-body' }, add)),
    ]);
  }

  /* The ball report: pick balls, get a long infographic and a PDF. */
  function reportCard(pool) {
    var counts = {};
    pool.forEach(function (g) { var id = S.primaryBall(g); if (id) counts[id] = (counts[id] || 0) + 1; });
    var ready = allBalls().filter(function (b) { return counts[b.id] >= 2; })
      .sort(function (a, b) { return counts[b.id] - counts[a.id]; });
    var MAX = 4;
    if (ready.length < 2) {
      return UI.card('Ball report', 'A shareable infographic comparing your balls', el('div', { class: 'card-body' },
        el('p', { class: 'sh-note', text: 'It needs at least two balls with two finished games each as the main ball. ' +
          (ready.length ? ready[0].name + ' is the only one so far.' : 'None qualify yet.') })));
    }
    var boxes = ready.map(function (b, i) {
      var box = el('input', { type: 'checkbox', value: b.id });
      box.checked = i < MAX;
      return box;
    });
    var err = el('p', { class: 'sh-note', hidden: true });
    boxes.forEach(function (box) {
      box.addEventListener('change', function () {
        var on = boxes.filter(function (x) { return x.checked; }).length;
        if (on > MAX) { box.checked = false; on--; }
        err.hidden = on >= 2;
        err.textContent = on >= 2 ? '' : 'Pick at least two balls.';
      });
    });
    var panel = window.ShotsShare.panel({
      label: 'Make ball report', kind: 'primary', filename: 'ball-report-' + today(), title: 'Ball report', pdf: true, tall: true,
      make: function () {
        var ids = boxes.filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
        if (ids.length < 2) return { error: 'Pick at least two balls.' };
        var report = window.BallStats.build(pool, { ids: ids, maxBalls: MAX, label: ballName });
        return window.Cards.ballReport(report, { name: shareName() });
      },
    });
    return UI.card('Ball report', 'A shareable infographic comparing your balls',
      el('div', { class: 'card-body sh-stack' }, [
        el('p', { class: 'sh-note', text: 'Pick up to ' + MAX + ' balls. Every game counts toward the ball that threw most of its first balls. Differences between balls are tested, so small samples are called out as luck.' }),
        el('div', { class: 'sh-stack' }, ready.map(function (b, i) {
          return el('label', { class: 'sh-check' }, [boxes[i], thumb(b.id, 'sm'), el('span', { text: b.name + ' \u00b7 ' + plural(counts[b.id], 'game') })]);
        })),
        err,
        panel,
      ]));
  }

  /* ---------- settings ---------- */

  function settingsPage() {
    var v = getVault();
    var token = el('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', placeholder: v.hasToken() ? 'A token is saved on this device' : 'github_pat_…' });
    var err = errorLine();
    var note = el('p', { class: 'sh-note', text: syncLine() });

    var tokenForm = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        if (!token.value.trim()) return showError(err, 'Paste the token first.');
        v.setToken(token.value).then(function () {
          token.value = '';
          ui.status = '';
          rerender();
        }, function (ex) { showError(err, ex.message); });
      },
    }, [
      field('GitHub token', token, v.hasToken() ? 'Saved, encrypted, on this device only.' : 'Needed only to save to GitHub. Viewing never needs it.'),
      err,
      el('div', { class: 'sh-actions' }, [
        el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Save token' }),
        v.hasToken() ? button('Remove token', function () { v.setToken('').then(rerender); }) : null,
      ]),
    ]);

    var nameInput = el('input', { type: 'text', value: shareName(), autocapitalize: 'words', placeholder: 'e.g. Steven Smith' });
    var nameNote = el('p', { class: 'sh-note', text: 'Printed on shared scorecards and reports.' });
    var nameForm = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        var value = nameInput.value.trim();
        v.commit(function (lib) { lib.settings = Object.assign({}, lib.settings, { name: value, updatedAt: now() }); }).then(function () {
          nameNote.textContent = value ? 'Saved.' : 'Cleared.';
          backgroundSync();
        }, function (ex) { nameNote.textContent = ex.message; });
      },
    }, [
      field('Name on shared cards', nameInput),
      nameNote,
      el('div', { class: 'sh-actions' }, el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Save name' })),
    ]);

    var honorNow = S.honorLimits(library().settings);
    var honorGame = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '300', value: String(honorNow.game) });
    var honorSeries = el('input', { type: 'number', inputmode: 'numeric', min: '1', max: '900', value: String(honorNow.series) });
    var honorNote = el('p', { class: 'sh-note', text: 'A game or a 3-game series at or above these gets the gold honor badge. 300 and 800 earn the top honor.' });
    var honorForm = el('form', {
      class: 'sh-form',
      onsubmit: function (e) {
        e.preventDefault();
        var g = Math.round(Number(honorGame.value)), r = Math.round(Number(honorSeries.value));
        if (!(g > 0 && g <= 300) || !(r > 0 && r <= 900)) { honorNote.textContent = 'Use a game from 1 to 300 and a series from 1 to 900.'; return; }
        v.commit(function (lib) { lib.settings = Object.assign({}, lib.settings, { honorGame: g, honorSeries: r, updatedAt: now() }); }).then(function () {
          honorNote.textContent = 'Saved.';
          backgroundSync();
        }, function (ex) { honorNote.textContent = ex.message; });
      },
    }, [
      el('div', { class: 'sh-grid' }, [field('Honor game', honorGame), field('Honor series (3 games)', honorSeries)]),
      honorNote,
      el('div', { class: 'sh-actions' }, el('button', { type: 'submit', class: 'sh-btn is-primary', text: 'Save honor scores' })),
    ]);

    var steps = el('ol', { class: 'sh-steps' }, [
      el('li', null, ['Open ', el('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener', text: 'GitHub › New fine-grained token' }), '.']),
      el('li', { text: 'Name it anything, set a short expiry (90 days is sensible), and under Repository access choose Only select repositories › turindev/bowlingTracker.' }),
      el('li', { text: 'Under Repository permissions set Contents to Read and write. Nothing else.' }),
      el('li', { text: 'Generate it, copy it, paste it above.' }),
    ]);

    var remembered = el('input', { type: 'checkbox' });
    v.isRemembered().then(function (on) { remembered.checked = on; });
    remembered.addEventListener('change', function () {
      (remembered.checked ? v.remember(30) : v.forget());
    });

    draw([
      head('Settings', 'Sync, access and backup'),
      subnav('settings'),
      UI.card('Sync', null, el('div', { class: 'card-body sh-stack' }, [
        note,
        el('div', { class: 'sh-actions' }, [
          button('Sync now', function () {
            note.textContent = 'Syncing…';
            v.sync().then(function (r) { ui.status = ''; ui.syncNote = syncMessage(r); }, function (ex) { ui.status = ex.message; ui.syncNote = syncMessage(ex.result); }).then(function () { rerender(); });
          }, 'primary'),
        ]),
      ])),
      UI.card('Sharing', 'Scorecards and reports', el('div', { class: 'card-body sh-stack' }, nameForm)),
      UI.card('Honor scores', 'What earns the gold badge', el('div', { class: 'card-body sh-stack' }, honorForm)),
      UI.card('GitHub token', 'Lets this device save your games to the repo', el('div', { class: 'card-body sh-stack' }, [tokenForm, steps])),
      UI.card('Access', null, el('div', { class: 'card-body sh-stack' }, [
        el('label', { class: 'sh-check' }, [remembered, el('span', { text: 'Stay unlocked on this device for 30 days' })]),
        el('div', { class: 'sh-actions' }, [
          button('Lock now', function () { v.lock(); v.forget().then(rerender); }),
        ]),
      ])),
      UI.card('Backup and privacy', null, el('div', { class: 'card-body sh-stack' }, [
        el('p', { class: 'sh-note', text: 'Your games are encrypted before they leave this device, and the file on GitHub is unreadable without your passphrase. The history of that file on the bowling-data branch is also your backup.' }),
        el('div', { class: 'sh-actions' }, [
          button('Download encrypted backup', function () {
            var blob = new Blob([v.exportEncrypted() || ''], { type: 'application/json' });
            var a = el('a', { href: URL.createObjectURL(blob), download: 'shot-tracker-backup.enc.json' });
            document.body.appendChild(a);
            a.click();
            a.remove();
          }),
          button('Forget this device', function () {
            if (!window.confirm('Remove the saved copy, token and key from this device? Anything not yet synced to GitHub is lost.')) return;
            v.wipeLocal().then(function () { location.hash = '#/shots'; rerender(); });
          }, 'danger'),
        ]),
      ])),
    ]);
  }

  window.ShotsView = { mount: mount };
})();
