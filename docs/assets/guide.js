/* Frostpeak Sled Park guide - page code (guide only: no part of the script). Data from data.js (window.FP). */
(function () {
    'use strict';
    const FP = window.FP || {};
    const $ = (s, r) => (r || document).querySelector(s);
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    // ------------------------------------------------------------------ copy buttons
    function copyText(text, btn) {
        const done = () => { if (!btn) return; const t = btn.textContent; btn.textContent = 'Copied'; btn.classList.add('is-done');
            setTimeout(() => { btn.textContent = t; btn.classList.remove('is-done'); }, 1300); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
        else fallback();
        function fallback() { const ta = el('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); done(); } catch (e) { /* nothing */ } ta.remove(); }
    }
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-copy]');
        if (b) { const src = document.getElementById(b.dataset.copy); copyText(src ? src.textContent : b.dataset.copy, b); }
    });

    // ------------------------------------------------------------------ header, hero, facts
    $('#ver').textContent = 'v' + (FP.version || '');
    const buy = $('#buy');
    if (FP.tebex) buy.href = FP.tebex;
    else { buy.removeAttribute('href'); buy.setAttribute('aria-disabled', 'true'); buy.textContent = 'Tebex link coming soon'; }
    if (!(FP.ui || {}).sledrun && (FP.world || {}).bridge_aerial) $('#heroPic').src = 'img/world/bridge_aerial.webp';
    const C = FP.course || {};
    const facts = [
        [(C.length / 1000 || 2.75).toFixed(2) + ' km', 'sled run'], [(C.loops || []).length || 2, 'loops'], [(C.jumps || []).length || 3, 'jumps'],
        [(FP.gear || []).length || 15, 'gear sets'], ['8', 'racers a race'], [(C.summit || 274) + ' m', 'start height']];
    $('#facts').innerHTML = facts.map(f => `<div class="fact"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('');

    // ------------------------------------------------------------------ 1 map
    const places = FP.places || [];
    const mapBox = $('#mapBox');
    let curPlace = null;
    places.forEach((p, i) => {
        const b = el('button', 'pin' + (p.kind ? ' pin--' + p.kind : ''), `<i><span>${i + 1}</span></i>`);
        b.style.left = p.at[0] + '%'; b.style.top = p.at[1] + '%';
        b.title = p.name; b.dataset.id = p.id;
        b.addEventListener('click', () => showPlace(p.id));
        mapBox.appendChild(b);
    });
    function showPlace(id) {
        const p = places.find(x => x.id === id) || places[0];
        if (!p) return;
        curPlace = p.id;
        mapBox.querySelectorAll('.pin').forEach(b => b.classList.toggle('is-on', b.dataset.id === p.id));
        const v = `vector3(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
        $('#placeInfo').innerHTML = `<h3>${esc(p.name)}</h3><p>${esc(p.text)}</p>
            <div class="coords"><span id="coordTxt">${v}</span><button class="copy" data-copy="coordTxt">Copy</button></div>
            <ul class="plist">${places.map((q, i) => `<li><button data-place="${q.id}" class="${q.id === p.id ? 'is-on' : ''}">${i + 1}. ${esc(q.name)}</button></li>`).join('')}</ul>`;
    }
    $('#placeInfo').addEventListener('click', e => { const b = e.target.closest('[data-place]'); if (b) showPlace(b.dataset.place); });
    showPlace('bridge');
    const W = FP.world || {};
    $('#world').innerHTML = ['bridge_aerial', 'parking', 'resort', 'bridge_arch', 'gate', 'race_props'].filter(k => W[k]).map(k =>
        `<button class="shot" data-big="img/world/${k}.webp" data-cap="${esc(W[k].cap)}"><img loading="lazy" src="img/world/${k}.webp" alt=""><span>${esc(W[k].cap)}</span></button>`).join('');

    // ------------------------------------------------------------------ 2 gear
    const SET = { blaze: ['#F2652B', 'rgba(242,101,43,.35)'], midnight: ['#2E3B8F', 'rgba(46,59,143,.30)'], aurora: ['#13A891', 'rgba(19,168,145,.32)'],
        glacier: ['#3FA9F5', 'rgba(63,169,245,.35)'], avalanche: ['#7F8BA0', 'rgba(127,139,160,.32)'] };
    const FEEL = {
        sled: ['Sleds', 'Planted and stable: smooth steering, tight turns when slow and wider ones when fast, a controlled slide that never spins out, self-righting, clean landings.'],
        board: ['Snowboards', 'Carve on the edge with a small slide when riding flat, more spin in the air, and a landing assist that levels the board (hold a trick key to land it yourself). Space jumps; arrow-key air combos give grabs and 360s.'],
        skate: ['Ice skates', 'Low-friction glide: W pushes in strides like a speed skater, S is a quick hockey stop, spin on the spot when slow. Pick up a pair at the yard\'s ice rink too.'],
    };
    const cats = FP.categories || [{ id: 'sled', label: 'Sleds' }, { id: 'board', label: 'Snowboards' }, { id: 'skate', label: 'Ice skates' }];
    function showGear(kind) {
        $('#gearTabs').querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', c.dataset.k === kind));
        const list = (FP.gear || []).filter(g => g.kind === kind);
        $('#gearCards').innerHTML = list.map(g => {
            const set = Object.keys(SET).find(s => g.id.indexOf(s) >= 0) || 'glacier';
            const pic = (FP.gearPics || {})[g.id] ? `<img loading="lazy" src="img/gear/${g.id}.webp" alt="${esc(g.label)}">` : '';
            return `<div class="gcard" style="--gc:${SET[set][1]};--gc2:${SET[set][0]}"><div class="gcard__pic">${pic}</div>
                <div class="gcard__body"><div class="gcard__name">${esc(g.label)}</div><div class="gcard__lore">${esc(g.lore)}</div></div></div>`;
        }).join('');
        const f = FEEL[kind];
        $('#gearFeel').innerHTML = `<div><b>How ${esc(f[0].toLowerCase())} ride</b><p style="margin:.3em 0 0">${esc(f[1])}</p></div>`;
    }
    $('#gearTabs').innerHTML = cats.map(c => `<button class="chip" data-k="${c.id}">${esc(c.label)}</button>`).join('');
    $('#gearTabs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) showGear(b.dataset.k); });
    showGear('sled');

    // ------------------------------------------------------------------ 3 modes
    const M = FP.modes || {};
    const TICKETS = [
        { id: 'free', cls: 'ticket--free', sign: 'green', kind: 'Any time', name: 'Free play', stub: 'Never closes',
          text: 'Mode, gear, GO - three clicks. As many players as you like, each on their own run. From the yard you get a ticket for the cable car and your sled waits at the top.',
          list: M.solo || [], more: 'Free play never pays rewards. Time Trial races a see-through ghost of your own best run (only on your PC).' },
        { id: 'race', cls: 'ticket--race', sign: 'blue', kind: 'With friends', name: 'Race', stub: 'Up to 8 racers',
          text: 'Join the open fun race or host one: pick a mode, switch power-ups on or off, and the lobby opens for 45 s. Everybody nearby gets an invite; the host can start alone.',
          list: M.event || [], more: 'Fun races pay no rewards, but times and wins count on the leaderboard. One open fun lobby at a time.' },
        { id: 'tour', cls: 'ticket--tour', sign: 'black', kind: 'For glory', name: 'Tournament', stub: 'Rewards for the top 3',
          text: 'Admins and the schedule open tournaments: 1 to 5 rounds, a mode per round, points per place every round (10 8 6 5 4 3 2 1) and standings in between.',
          list: M.event || [], more: 'Tournaments are the only events that pay: money and / or items for the overall top 3, set by admins.' },
    ];
    $('#tickets').innerHTML = TICKETS.map(t => `<button class="ticket ${t.cls}" data-t="${t.id}">
        <div class="ticket__top"><span class="sign sign--${t.sign}"><i></i></span><div><div class="ticket__kind">${esc(t.kind)}</div><div class="ticket__name">${esc(t.name)}</div></div></div>
        <div class="ticket__body">${esc(t.text)}</div><div class="ticket__perf"></div>
        <div class="ticket__stub"><span>${esc(t.stub)}</span><span class="barcode"></span></div></button>`).join('');
    const MATRIX = [
        ['Time Trial (free play)', 1, 0, 0, 1], ['Trick Attack (free play)', 1, 0, 0, 0], ['Snowflake Hunt (free play)', 1, 0, 0, 0], ['Practice (free play)', 0, 0, 1, 0],
        ['Fun race (any mode)', 1, 0, 2, 0], ['Tournament (any mode)', 1, 1, 3, 0]];
    const PU = ['no', 'yes', 'host\'s switch', 'admin\'s switch'];
    function showTicket(id) {
        const t = TICKETS.find(x => x.id === id);
        $('#tickets').querySelectorAll('.ticket').forEach(b => b.classList.toggle('is-on', b.dataset.t === id));
        $('#modePanel').style.setProperty('--c', getComputedStyle($('.' + t.cls)).getPropertyValue('--c'));
        $('#modePanel').innerHTML = `<h3>${esc(t.name)} - the modes</h3><div class="modelist">${t.list.map(m =>
            `<div class="mode" style="--c:var(--${t.sign === 'black' ? 'black' : t.sign}-sign)"><b>${esc(m.label)}</b><div class="muted">${esc(m.desc)}</div></div>`).join('')}</div>
            <p style="margin-top:14px">${esc(t.more)}</p>
            <table class="matrix"><tr><th></th><th>Records</th><th>Rewards</th><th>Power-ups</th><th>Ghost</th></tr>${MATRIX.map(r =>
                `<tr><td>${esc(r[0])}</td>${[r[1], r[2]].map(v => `<td class="${v ? 'yes' : 'no'}">${v ? 'yes' : 'no'}</td>`).join('')}
                <td class="${r[3] ? 'yes' : 'no'}">${PU[r[3]]}</td><td class="${r[4] ? 'yes' : 'no'}">${r[4] ? 'yes' : 'no'}</td></tr>`).join('')}</table>
            <p class="small muted" style="margin-top:10px">The out rule: in a race and on a timed free run, getting off your gear starts a 5 s countdown - back on in time and you ride on, otherwise you are OUT.</p>`;
    }
    $('#tickets').addEventListener('click', e => { const b = e.target.closest('.ticket'); if (b) showTicket(b.dataset.t); });
    showTicket('free');

    // ------------------------------------------------------------------ 4 keys
    const KEYS = [
        ['Q', 1, 1], ['W', 2, 1], ['E', 3, 1], ['R', 4, 1], ['Backspace', 10, 1, 3],
        ['A', 1, 2], ['S', 2, 2], ['D', 3, 2], ['F', 4, 2], ['G', 5, 2], ['J', 7, 2], ['Up', 11, 2],
        ['Shift', 1, 3, 2], ['Space', 4, 3, 5], ['Left', 10, 3], ['Down', 11, 3], ['Right', 12, 3]];
    const KDO = {
        sled: { W: 'Kick-push (when slow). In the air: flip forward.', S: 'Brake. In the air: flip backward.', A: 'Steer left. In the air: spin.', D: 'Steer right. In the air: spin.',
            Q: 'Roll left in the air.', E: 'Roll right in the air. On foot: use boards, cable car doors, the rink, the big screen.', Shift: 'Boost - filled by tricks, clean landings, drafting and snowflakes.',
            R: 'Respawn on the course (3 s cooldown; at a jump or loop you come back after it).', G: 'Use the power-up you hold (races with power-ups on).', J: 'Practice: respawn at any checkpoint.',
            F: 'Get off the sled. In a race this starts the 5 s out countdown.' },
        board: { W: 'Push. In the air: flip forward.', S: 'Brake. In the air: flip backward.', A: 'Lean into a left turn (carve). In the air: spin.', D: 'Lean into a right turn (carve). In the air: spin.',
            Q: 'Roll left in the air.', E: 'Roll right in the air. On foot: use boards, doors, the rink, the big screen.', Space: 'Jump.', Shift: 'Boost.', R: 'Respawn on the course.', G: 'Use your power-up.',
            J: 'Practice: respawn at a checkpoint.', F: 'Get off the board.', Up: 'Air combo key: grab.', Down: 'Air combo key: grab.', Left: 'Air combo key: 360 spin.', Right: 'Air combo key: 360 spin.' },
        skate: { W: 'Push in strides like a speed skater.', S: 'Hockey stop.', A: 'Turn left. Slow: spin on the spot. In the air: spin.', D: 'Turn right. In the air: spin.',
            E: 'On foot: pick up skates at the rink, use boards, doors, the big screen.', Space: 'Jump.', Shift: 'Boost.', R: 'Respawn on the course.', G: 'Use your power-up.',
            J: 'Practice: respawn at a checkpoint.', F: 'Take the skates off.', Up: 'Air combo key: grab.', Down: 'Air combo key: grab.', Left: 'Air combo key: 360 spin.', Right: 'Air combo key: 360 spin.' },
        watch: { Left: 'Watch the previous rider.', Right: 'Watch the next rider.', Backspace: 'Stop watching (your character waits at the screen).', E: 'At the big screen: start watching a rider.' },
    };
    let keyMode = 'sled', keyOn = null;
    const keyTabs = [['sled', 'Sled'], ['board', 'Snowboard'], ['skate', 'Ice skates'], ['watch', 'Big screen']];
    $('#keyTabs').innerHTML = keyTabs.map(k => `<button class="chip" data-k="${k[0]}">${k[1]}</button>`).join('');
    $('#kbd').innerHTML = KEYS.map(k => `<button class="key" data-key="${k[0]}" style="grid-column:${k[1]} / span ${k[3] || 1};grid-row:${k[2]}">${
        { Up: '&uarr;', Down: '&darr;', Left: '&larr;', Right: '&rarr;' }[k[0]] || k[0]}</button>`).join('');
    function drawKeys() {
        const d = KDO[keyMode];
        $('#keyTabs').querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', c.dataset.k === keyMode));
        $('#kbd').querySelectorAll('.key').forEach(b => { b.classList.toggle('has', !!d[b.dataset.key]); b.classList.toggle('is-on', b.dataset.key === keyOn && !!d[keyOn]); });
        $('#keyInfo').innerHTML = keyOn && d[keyOn] ? `<b>${esc(keyOn)}</b><div>${esc(d[keyOn])}</div>` : '<span class="muted">Click a dark key to see what it does.</span>';
    }
    $('#keyTabs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { keyMode = b.dataset.k; drawKeys(); } });
    $('#kbd').addEventListener('click', e => { const b = e.target.closest('.key'); if (b) { keyOn = b.dataset.key; drawKeys(); } });
    keyOn = 'Shift'; drawKeys();

    // ------------------------------------------------------------------ 5 cable car
    const T = FP.tram || { dwell: 20, travel: 77, seats: 6 };
    $('#liftLead').textContent += ` Each car stops ${T.dwell} s at each station with the doors open, then travels about ${T.travel} s. Admins change the speed and the stop in game.`;
    const LS = [
        ['Walk to the platform', 'The platform shows when the next car comes. Riding a sled to the base station? Press E to hand it back - a free-play sled becomes a ticket.'],
        ['Press E at an open door', `You sit down on one of the ${T.seats} seats and ride behind the car walls. Doors close 3 s before the car leaves.`],
        ['Ride up', 'Nobody can skip the ride: everybody rides the whole way. Changed your mind? E gets you off while still docked.'],
        ['Get off at the top', 'You step out by yourself when the doors open. With a ticket, your sled waits on a free start spot.']];
    $('#liftSteps').innerHTML = LS.map((s, i) => `<button class="step" data-s="${i}" style="border:0;text-align:left;cursor:pointer;font:inherit"><b>${esc(s[0])}</b><span class="muted small">${esc(s[1])}</span></button>`).join('');
    const car = $('#cableCar');
    // the wire runs from (4 %, 40 px) to (96 %, 8 px); the car hangs 9 px under it
    function liftAt(i) {
        const f = [0.07, 0.07, 0.5, 0.93][i], y = 40 - (f - 0.04) / 0.92 * 32;
        car.style.left = `calc(${f * 100}% - 17px)`; car.style.top = (y + 9) + 'px';
        $('#liftSteps').querySelectorAll('.step').forEach((b, j) => b.classList.toggle('is-on', j === i));
    }
    $('#liftSteps').addEventListener('click', e => { const b = e.target.closest('.step'); if (b) liftAt(+b.dataset.s); });
    liftAt(0);

    // ------------------------------------------------------------------ 6 screens
    const SHOTS = {
        Menus: [['sledrun', 'The Frostpeak menu', 'Free play, race or tournament.'], ['sledrun_sled', 'Pick a sled', 'Five sleds, all equally fast.'],
            ['sledrun_boards', 'Snowboards', 'Same menu, the board tab.'], ['sledrun_skates', 'Ice skates', 'Ride the run on skates.'],
            ['sledrun_free_modes', 'Free-play modes', 'Time Trial, Trick Attack, Snowflake Hunt, Practice.'], ['sledrun_race_modes', 'Host a race', 'Pick the mode and power-ups.'],
            ['sledrun_tournament', 'Tournament sign-up', 'Rounds, modes and rewards.'], ['rent', 'Rental counter', 'Walk up to a display sled.'], ['rink_skates', 'Ice rink', 'Pick a pair of skates.']],
        Riding: [['hud', 'Race HUD', 'Position, time, checkpoint, speed, boost.'], ['skate_hud', 'On skates', 'The HUD on ice skates.'], ['countdown', 'Countdown', '3-2-1 at the start gate.'],
            ['go', 'GO', 'The bar drops, go.'], ['trick', 'Tricks', 'Trick names and points pop up.'], ['air_combo', 'Air combo', 'Hit the arrows in order.'],
            ['finish', 'Finish', 'Your place and time.'], ['off_sled', 'Off the sled', '5 seconds to get back on.'], ['out', 'OUT', 'Too late or wrecked.'],
            ['powerups_hud', 'Power-ups', 'G uses the one you hold.'], ['elimination', 'Elimination', 'Knockout gates.'], ['snowflake_hunt_hud', 'Snowflake Hunt', 'Collect the glowing snowflakes.'],
            ['trick_attack_hud', 'Trick Attack', 'Score as many points as you can.'], ['practice_checkpoints', 'Practice', 'J: respawn at any checkpoint.'],
            ['cable_car', 'Cable car', 'When the next gondola comes.'], ['lift', 'On the way up', 'Riding the cable car.'], ['spectate', 'Watching a rider', 'From the big screen.']],
        Results: [['results', 'Race results', 'Places, times, best tricks.'], ['board', 'Leaderboard', 'Best times per gear type.'], ['board_tricks', 'Trick masters', 'Leaderboard tabs.'],
            ['board_me', 'My stats', 'Your own numbers.'], ['lobby', 'Race lobby', 'Who is in, time to start.'], ['invite', 'Race invite', 'Join with one click.'],
            ['tournament_standings', 'Tournament standings', 'Points after each round.'], ['tournament_final', 'Tournament final', 'The podium and rewards.'], ['notify', 'Notices', 'The park\'s own notice cards.']],
        Admin: [['admin', 'Admin: event', 'Start, stop, open tournaments.'], ['admin_tournament', 'Admin: tournament', 'Rounds, modes, points, rewards.'],
            ['admin_schedule', 'Admin: schedule', 'Automatic tournaments.'], ['admin_rules', 'Admin: race rules', 'Lobby time, power-ups, cable car.'],
            ['places_tab', 'Admin: places', 'Move sleds, spawns, boards.'], ['places_points', 'Admin: points', 'Boards, screen, platforms.'], ['place_mode', 'Place mode', 'Aim, turn, save.'],
            ['fit', '/sledfit', 'Fine-tune how a sled sits.']],
    };
    const UI = FP.ui || {};
    function showShots(group) {
        $('#shotTabs').querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', c.dataset.g === group));
        $('#shots').innerHTML = SHOTS[group].filter(s => UI[s[0]]).map(s => `<button class="shot" data-big="img/ui/${s[0]}.webp" data-cap="${esc(s[1] + ' - ' + s[2])}">
            <img loading="lazy" src="img/ui/${s[0]}.webp" alt="${esc(s[1])}"><span><b>${esc(s[1])}</b>${esc(s[2])}</span></button>`).join('') || '<p class="muted">Pictures coming soon.</p>';
    }
    $('#shotTabs').innerHTML = Object.keys(SHOTS).map(g => `<button class="chip" data-g="${g}">${g}</button>`).join('');
    $('#shotTabs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) showShots(b.dataset.g); });
    showShots('Menus');

    // lightbox
    const lb = $('#lightbox');
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-big]');
        if (b) { $('img', lb).src = b.dataset.big; $('p', lb).textContent = b.dataset.cap || ''; lb.hidden = false; return; }
        if (e.target.closest('#lightbox')) lb.hidden = true;
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

    // ------------------------------------------------------------------ 7 install
    const STEPS = [
        ['Download and unzip', 'From your Tebex / Keymaster downloads. You get <code>rklfrostpeak_map</code> (with the Christmas plaza), <code>rklfrostpeak</code> and the optional <code>minimap_kit</code>.'],
        ['Copy the two folders', '<code>rklfrostpeak_map</code> into your maps folder (for example <code>resources/[maps]</code>), <code>rklfrostpeak</code> into your scripts folder. Coming from 1.5.0 or older: delete the old <code>rklfrostpeak_xmas</code> folder - the plaza is in the map now.'],
        ['OneSync on, game build 3258 or newer', 'The park spawns its sleds on the server (OneSync) and uses the game\'s veto karts under the sleds (game build 3258+, <code>sv_enforceGameBuild 3258</code>).'],
        ['Add the lines to server.cfg', 'The map first, then the script - use the box on the right.'],
        ['Database: nothing to do', 'With oxmysql the tables are made on the first start (<code>sql/install.sql</code> holds the same, if you prefer). Without oxmysql records are kept in the server\'s own storage.'],
        ['Make yourself an admin', 'Add the ACE line, or use your framework\'s admin groups. In game, <code>/sledadmincheck</code> shows what the check sees for you.'],
        ['Restart the server', 'A new map needs a full restart; players reconnect once.'],
        ['Go and ride', 'Drive to the bridge at X -3045, Y 214 on the Great Ocean Highway, park, walk into the yard and press E at the lobby board.']];
    const KEY = 'fpGuideInstall';
    let ticks = {};
    try { ticks = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { ticks = {}; }
    function drawInstall() {
        $('#instList').innerHTML = STEPS.map((s, i) => `<li class="${ticks[i] ? 'is-done' : ''}"><input type="checkbox" data-i="${i}" ${ticks[i] ? 'checked' : ''} aria-label="${esc(s[0])}">
            <div><div class="check__t">${i + 1}. ${esc(s[0])}</div><div class="muted small">${s[1]}</div></div></li>`).join('') +
            `<li><div class="note note--warn small" style="flex:1"><b>Updating?</b> Never overwrite <code>rklfrostpeak/data/</code> - it holds your live settings, places and firework shows.</div></li>`;
        const n = STEPS.filter((s, i) => ticks[i]).length;
        $('#instBar').style.width = (100 * n / STEPS.length) + '%';
    }
    $('#instList').addEventListener('change', e => { const c = e.target.closest('input[data-i]'); if (!c) return; ticks[c.dataset.i] = c.checked;
        try { localStorage.setItem(KEY, JSON.stringify(ticks)); } catch (er) { /* private mode */ } drawInstall(); });
    drawInstall();
    const OPTS = [['ace', 'Admin rights for group.admin (ACE)', true], ['build', 'Set the game build (3258)', false]];
    $('#cfgOpts').innerHTML = OPTS.map(o => `<label><input type="checkbox" data-o="${o[0]}" ${o[2] ? 'checked' : ''}> ${esc(o[1])}</label>`).join('');
    function drawCfg() {
        const on = k => $(`#cfgOpts input[data-o="${k}"]`).checked;
        const L = ['# Frostpeak Sled Park (OneSync must be on)'];
        if (on('build')) L.push('sv_enforceGameBuild 3258');
        L.push('ensure rklfrostpeak_map');
        L.push('ensure rklfrostpeak');
        if (on('ace')) L.push('add_ace group.admin rklfrostpeak.admin allow');
        $('#cfgOut').textContent = L.join('\n');
    }
    $('#cfgOpts').addEventListener('change', drawCfg);
    drawCfg();
    const NEEDS = [['FiveM server with OneSync', 'needed'], ['Game build 3258 or newer', 'needed'], ['ESX, QBCore or Qbox', 'optional - names, admins, money rewards (found by itself; runs standalone too)'],
        ['oxmysql', 'optional - player records (otherwise the server\'s own storage)'], ['ox_inventory', 'optional - only for item rewards'],
        ['A death script', 'optional - esx_death, wasabi_ambulance, qb-ambulancejob or esx_ambulancejob are found by themselves; otherwise the park revives you itself'],
        ['ox_lib / ox_target', 'not needed']];
    $('#needs').innerHTML = NEEDS.map(n => `<tr><td><b>${esc(n[0])}</b></td><td class="muted">${esc(n[1])}</td></tr>`).join('');

    // ------------------------------------------------------------------ 8 admins
    const FW = {
        'Any server': ['The server console.', 'Anyone with the ACE <code>rklfrostpeak.admin</code> - <code>add_ace group.admin rklfrostpeak.admin allow</code>.',
            'Anyone allowed every command (<code>add_ace group.admin command allow</code>).', 'The admins of the other RKL scripts (<code>Config.Admin.SharedAces</code>).'],
        ESX: ['Players in the ESX groups <code>admin</code>, <code>superadmin</code>, <code>god</code> or <code>owner</code>, or anyone ESX itself calls an admin.', 'Plus everything under "Any server".'],
        'QBCore / Qbox': ['Players with the permission <code>god</code> or <code>admin</code> (<code>Config.Admin.QBCore</code>).', 'Plus everything under "Any server".'],
        Standalone: ['No framework: the ACE rules under "Any server" decide. Money rewards need a framework; item rewards need ox_inventory.'],
    };
    function showFw(k) {
        $('#fwTabs').querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', c.dataset.f === k));
        $('#fwRules').innerHTML = FW[k].map(r => `<div>${r}</div>`).join('');
    }
    $('#fwTabs').innerHTML = Object.keys(FW).map(k => `<button class="chip" data-f="${k}">${k}</button>`).join('');
    $('#fwTabs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) showFw(b.dataset.f); });
    showFw('Any server');
    const ADM = [
        ['Event', 'admin', 'What the course is doing now. Open a one-round tournament, start now (also without enough racers), stop or reset a race. Switch free play, free play during tournaments and Time Trial ghosts on or off.'],
        ['Tournament', 'admin_tournament', 'Rounds (1 to 5), the mode of each round, the gear type, points per place, and the money / item rewards for the overall top 3.'],
        ['Schedule', 'admin_schedule', 'Automatic tournaments: every so many minutes or at set times of day, with a mode rotation.'],
        ['Race rules', 'admin_rules', 'Lobby time, minimum racers, Elimination gates, snowflake points, finish bonus, power-ups (and in tournaments), and the cable car\'s speed and stop time.'],
        ['Places', 'places_points', 'Move the display sleds, spawns, start spots, the grid, boards, the big screen, snowflake pickups and firework boxes. Every entry: Move, Go to, Delete or back to default.'],
        ['Fireworks', '', 'Race effects (confetti at the start, fireworks for finishers and free-run finishes), ground firework boxes, the 9 ready-made shows, your own shows in the editor with a live preview, and up to 8 timed shows a day. Also /sledfireworks.']];
    function showAdm(i) {
        $('#adminTabs').querySelectorAll('.chip').forEach(c => c.classList.toggle('is-on', +c.dataset.a === i));
        const a = ADM[i];
        $('#adminText').textContent = a[2];
        const sb = $('#adminShot');
        if (a[1] && UI[a[1]]) { sb.hidden = false; sb.dataset.big = `img/ui/${a[1]}.webp`; sb.dataset.cap = 'Admin panel - ' + a[0]; $('img', sb).src = `img/ui/${a[1]}.webp`; }
        else sb.hidden = true;
    }
    $('#adminTabs').innerHTML = ADM.map((a, i) => `<button class="chip" data-a="${i}">${a[0]}</button>`).join('');
    $('#adminTabs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) showAdm(+b.dataset.a); });
    showAdm(0);
    const PK = [['Mouse wheel', 'turn (hold Shift: fine)'], ['Arrow keys', 'nudge'], ['Page Up / Page Down', 'height'], ['G', 'snap to the ground on / off'], ['E or Enter', 'save'], ['Backspace', 'cancel']];
    $('#placeKeys').innerHTML = PK.map(p => `<tr><td style="width:40%"><b>${esc(p[0])}</b></td><td>${esc(p[1])}</td></tr>`).join('') +
        '<tr><td colspan="2" class="muted small">The server checks every save and keeps everything inside the park. Saved at once for everyone.</td></tr>';

    // ------------------------------------------------------------------ 9 commands
    const CMDS = [
        ['/sled', 'all', 'Open the Frostpeak menu (near the yard or the summit).'],
        ['/sledjoin', 'all', 'Join the open race - the menu opens at its race step.'],
        ['/sledstart', 'host', 'Start your fun race now (alone is fine).'],
        ['/sledrace leave', 'all', 'Leave the lobby (in a race: Did Not Finish).'],
        ['/sledrace status', 'all', 'One line: what the course is doing.'],
        ['/sledrace open [mode]', 'admin', 'Open a one-round tournament: race, elim, tricks or scrolls (Snowflake Hunt). Works from the console too.'],
        ['/sledrace start [force]', 'admin', 'Skip the lobby timer (force: also without enough racers).'],
        ['/sledrace stop | reset', 'admin', 'Cancel the race / everything back to idle.'],
        ['/sledadmin', 'admin', 'The admin panel: event, tournament, schedule, race rules, places, fireworks.'],
        ['/sledfireworks', 'admin', 'The admin panel on its Fireworks tab. Console: sledfireworks lists the shows, sledfireworks <show> [start|finish] plays one.'],
        ['/sledfit <id>', 'admin', 'On a sled: sliders for how the sled and the rider sit; prints and copies the line for the config.'],
        ['/sleddebug', 'all', 'A debug line on screen (speed, height, in the air...) for bug reports.'],
        ['/sledadmincheck [id]', 'all', 'Every admin rule and what it says for you (an id: admins / console).']];
    const WHO = { all: ['who--all', 'Everyone'], admin: ['who--admin', 'Admin'], host: ['who--host', 'Race host'] };
    function drawCmds(q) {
        q = (q || '').toLowerCase().trim();
        const rows = CMDS.filter(c => !q || (c[0] + ' ' + c[2] + ' ' + WHO[c[1]][1]).toLowerCase().indexOf(q) >= 0);
        $('#cmdTable').innerHTML = '<tr><th>Command</th><th>Who</th><th>What it does</th></tr>' + (rows.map(c =>
            `<tr><td><code>${esc(c[0])}</code></td><td><span class="who ${WHO[c[1]][0]}">${WHO[c[1]][1]}</span></td><td>${esc(c[2])}</td></tr>`).join('') ||
            '<tr><td colspan="3" class="muted">Nothing found.</td></tr>');
    }
    $('#cmdSearch').addEventListener('input', e => drawCmds(e.target.value));
    drawCmds('');

    // ------------------------------------------------------------------ 10 fix it
    const FIX = [
        ['Sleds look like go-karts / gear is missing', ['The map resource is not running, or it starts after the script.', 'Put <code>ensure rklfrostpeak_map</code> before <code>ensure rklfrostpeak</code>.', 'After the first install restart the whole server - a new map needs it.']],
        ['"Admins only" when I open /sledadmin', ['Type <code>/sledadmincheck</code>: it lists every rule and its answer for you.', 'Add <code>add_ace group.admin rklfrostpeak.admin allow</code> (and make sure you are in group.admin), or use your framework\'s admin group.', 'Restart the script after changing server.cfg.']],
        ['Nobody gets money or items', ['Only tournaments pay - free play and fun races never do.', 'Set the rewards in /sledadmin > Tournament.', 'Money needs ESX, QBCore or Qbox. Items need ox_inventory and the item must exist there first.']],
        ['I lost my settings after an update', ['The <code>rklfrostpeak/data</code> folder holds the live settings, places and firework shows. Keep it when you copy a new version over.', 'Put your old copy of that folder back and restart the script.']],
        ['The island is not on my minimap', ['The park has a map blip (Config.Blip).', 'The package\'s <code>minimap_kit</code> has the island, bridge and parking lot as layers to add to the minimap your server uses.']],
        ['Grass, a palm or bushes poke through the bridge end', ['Update both resources: the map removes the grass under the bridge\'s end, the script hides a palm, bushes and garden pieces there.', 'If another resource streams <code>ch1_02_grass_0.ymap</code>, only one of the two files is used - remove the other one or merge them.']],
        ['A rider floats above or sinks into a sled', ['Sit on that sled and type <code>/sledfit &lt;id&gt;</code>.', 'Move the sliders until it looks right; the line for the config is printed and copied.', 'Paste it over that sled\'s line in <code>config/config.lua</code>.']],
        ['I cannot join a race', ['Only one fun race lobby can be open at a time; a tournament closes it.', 'A race is ridden on one gear type - pick the same type (sleds, snowboards or skates) as the race.', 'Lobbies close when the race starts; wait for the next one or ride free play.']],
        ['I cannot get into the cable car', ['Walk to a car that stands at the station with the doors open and press E at the door.', 'Each car has 6 seats; doors close 3 s before it leaves.', 'On a sled at the base station: press E to hand the sled back first.']],
        ['Someone died on the course', ['After 5 s they stand at the summit start again, revived through your death script (or the park\'s own revive). Their inventory is kept.', 'Deaths in the yard, at the rink or on foot at the base station are your server\'s normal deaths.']],
        ['The Christmas plaza shows twice', ['Since 1.6.0 the plaza is part of <code>rklfrostpeak_map</code>.', 'Delete the old <code>rklfrostpeak_xmas</code> folder and its <code>ensure</code> line, then restart the server.', 'While it still runs, the server console prints a warning from rklfrostpeak.']],
        ['Firework text misses letters', ['Update to 1.6.1 or newer: the written dots are glows drawn on the screen, so two full lines of 16 letters are written whole.', 'If you set <code>Config.Fireworks.Written.Draw = \'marker\'</code>, long words lose letters: the game draws only so many markers a frame, shared with every other script.']],
        ['The board or skates sink into the snow or the ice', ['Update both resources to 1.6.4 or newer (script and map) and restart the server.', 'Your own board / skates are kept on the snow by the rider\'s height: on the ground the lowest point of the board or the blades is read against the snow (the ice top on the rink), and the next clip up plays when it is under, one clip down when it floats (<code>Config.GroundFit</code>).', 'The map 1.6.4 has clip heights in 5 cm steps (55, 65, 75, 85, 95) and the boards ride at <code>lift = 75</code>. With an older map 75 plays 80.', 'If you set a lift by hand with <code>/sledfit</code>, the fit is off for that gear.', 'On a run, landing outside the walls puts you back on the track after 0.7 s (<code>Config.Respawn.OutsideLane</code>).']],
        ['The board rumbles or shakes while riding', ['Update to 1.6.4 or newer: the old tyre raise (<code>Config.KartRaise</code>) is off. It made the hidden kart\'s tyres bigger to lift the board; the kart settled back as soon as it moved, the tyres kept growing, and the kart rumbled and shook on them.', 'Leave <code>Config.KartRaise.Enabled = false</code>: the ground fit (<code>Config.GroundFit</code>) keeps the board on the snow through the rider\'s height.']],
        ['A skater shakes at the rink boards', ['Update to 1.6.2 or newer: the hidden kart keeps off the boards at any heading (<code>Config.Rink.BoardX</code>, <code>BoardY</code>, <code>BoardR</code>, <code>BoardGap</code>).', 'A push toward the boards slower than <code>Config.Rink.StopBelow</code> (3 m/s) just stops there; faster hits bounce back (<code>Config.Rink.Bounce</code>).']],
        ['The rider sits down for a moment (in a jump)', ['Update to 1.6.2 or newer: when the game knocks the riding clip off (a hit, a hard landing), it comes back after <code>Config.RidePose.GuardMs</code> (40 ms since 1.6.4) instead of the rider sitting in the kart\'s seat.']],
        ['Another map overlaps the park', ['The island sits in the sea off the west coast: X -3420 to -2460, Y -1010 to 220.', 'Any other map in that patch of sea will overlap - only one can be there.']]];
    function showFix(i) {
        $('#fixList').querySelectorAll('button').forEach((b, j) => b.classList.toggle('is-on', j === i));
        $('#fixAns').innerHTML = `<h3>${esc(FIX[i][0])}</h3><ol>${FIX[i][1].map(s => `<li>${s}</li>`).join('')}</ol>`;
    }
    $('#fixList').innerHTML = FIX.map((f, i) => `<button data-i="${i}">${esc(f[0])}</button>`).join('');
    $('#fixList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showFix(+b.dataset.i); });
    showFix(0);

    // ------------------------------------------------------------------ 11 changelog
    $('#logs').innerHTML = (FP.changelog || []).map((c, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(c.v)} <span class="date">${esc(c.d)}</span></summary><div class="body">${c.html}</div></details>`).join('');

    // ------------------------------------------------------------------ nav highlight
    const links = Array.from(document.querySelectorAll('#nav a'));
    const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id)); }),
            { rootMargin: '-40% 0px -55% 0px' });
        secs.forEach(s => io.observe(s));
    }
})();
