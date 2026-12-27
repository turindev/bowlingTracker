/* Loads the real stats engine under a window shim and checks league rule 9:
   book average for the first 12 games, bowled average after. */
const fs = require('fs');
const vm = require('vm');

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('path').join(__dirname, '..', 'js', 'stats.js'), 'utf8'), ctx);
const { build, handicapFor } = ctx.window.LeagueStats;

const fails = [], ok = [];
const check = (l, c, d) => (c ? ok : fails).push(l + (c ? '' : '  →  ' + d));

// One bowler, book average 150, who bowls a flat 180 every game.
// Book handicap    = floor((220-150) * .9) = 63
// Bowled handicap  = floor((220-180) * .9) = 36
const WEEKS = 6;
const fixture = {
  league: { name: 'T', weeksInSeason: 32 },
  scoring: { gamesPerWeek: 3, useHandicap: true, handicapBasis: 220,
             handicapPercent: 90, pointsPerGame: 1, pointsForSeries: 1 },
  teams: [{ id: 't1', name: 'A' }, { id: 't2', name: 'B' }],
  players: [{ id: 'p1', name: 'Flat', teamId: 't1', entryAverage: 150 },
            { id: 'p2', name: 'Rival', teamId: 't2', entryAverage: 200 }],
  weeks: Array.from({ length: WEEKS }, (_, i) => ({
    number: i + 1, date: '2026-09-0' + ((i % 8) + 1),
    scores: [{ playerId: 'p1', games: [180, 180, 180] },
             { playerId: 'p2', games: [200, 200, 200] }],
    matches: [{ homeTeamId: 't1', awayTeamId: 't2', lanes: '1-2' }],
  })),
};

check('book handicap is 63', handicapFor(150, fixture.scoring) === 63, handicapFor(150, fixture.scoring));
check('bowled handicap is 36', handicapFor(180, fixture.scoring) === 36, handicapFor(180, fixture.scoring));

const m = build(fixture);
const p = m.players.find(x => x.id === 'p1');
const byWeek = p.weeks.map(w => w.handicap);

// Weeks 1-4 are games 1-12, so they stay on the book average. Week 5 is the
// first bowled on the adjusted one.
check('weeks 1-4 use the book average',
      byWeek.slice(0, 4).every(h => h === 63), JSON.stringify(byWeek));
check('week 5 switches to the bowled average', byWeek[4] === 36, JSON.stringify(byWeek));
check('week 6 stays on the bowled average', byWeek[5] === 36, JSON.stringify(byWeek));
check('the switch is at game 13, not week 5 by name', byWeek.indexOf(36) === 4, JSON.stringify(byWeek));
check('current handicap is the adjusted one', p.handicap === 36, p.handicap);
check('established flag set', p.established === true, p.established);
check('nothing left to establish', p.gamesToEstablish === 0, p.gamesToEstablish);

// A team's night must be scored on that night's handicap, not today's.
const t1 = m.teams.find(t => t.id === 't1');
const wk1 = t1.weeks.find(w => w.number === 1);
const wk5 = t1.weeks.find(w => w.number === 5);
check('week 1 team handicap uses the book number', wk1.handicap === 63, wk1.handicap);
check('week 5 team handicap uses the adjusted number', wk5.handicap === 36, wk5.handicap);
check('week 1 hdcp series is scratch + 3 x book',
      wk1.hdcpSeries === 540 + 63 * 3, wk1.hdcpSeries);
check('week 5 hdcp series is scratch + 3 x adjusted',
      wk5.hdcpSeries === 540 + 36 * 3, wk5.hdcpSeries);
check('week 1 was not retroactively rescored', wk1.hdcpSeries !== 540 + 36 * 3, wk1.hdcpSeries);

// A bowler who misses weeks establishes later: games, not weeks, are counted.
const sparse = JSON.parse(JSON.stringify(fixture));
sparse.weeks.forEach((w, i) => {
  if (i % 2 === 1) w.scores = w.scores.filter(s => s.playerId !== 'p1');
});
const sp = build(sparse).players.find(x => x.id === 'p1');
const spWeeks = sp.weeks.map(w => w.number + ':' + w.handicap);
check('a bowler who misses weeks stays on book longer',
      sp.weeks.every(w => w.handicap === 63), JSON.stringify(spWeeks));
check('and still owes games to establish', sp.gamesToEstablish === 3, sp.gamesToEstablish);

// Averages are whole pins, the fraction dropped, before the handicap is taken.
// 2111 over 12 is 175.92: kept as 175, that is 40; unrounded it would be 39.
const trunc = {
  scoring: fixture.scoring,
  teams: [{ id: 't1', name: 'T' }],
  players: [{ id: 'p1', name: 'P', teamId: 't1', entryAverage: 200 }],
  weeks: [1, 2, 3, 4].map(n => ({ number: n, date: '2026-09-0' + n, matches: [],
    scores: [{ playerId: 'p1', games: n === 4 ? [176, 176, 175] : [176, 176, 176] }] })),
};
const tp = build(trunc).players[0];
check('an established average drops its fraction: 2111/12 gives handicap 40',
      tp.handicap === 40, tp.handicap);

// The real league data, against the week-4 sheet: bowlers with 12 games are
// on what they have bowled, everyone else is still on book.
const real = fs.readFileSync(require('path').join(__dirname, '..', 'data', 'league.js'), 'utf8');
const rctx = { window: {} };
vm.createContext(rctx);
vm.runInContext(real, rctx);
const raw = rctx.window.LEAGUE_DATA;
// Later corrections (pin adjustments, book changes) stay out of earlier sheets.
const upTo = n => build(Object.assign({}, raw, {
  weeks: raw.weeks.filter(w => w.number <= n),
  players: raw.players.map(p => {
    if (!p.pinAdjustments && !p.bookChanges) return p;
    const q = Object.assign({}, p);
    if (p.pinAdjustments) q.pinAdjustments = p.pinAdjustments.filter(a => a.afterWeek < n);
    if (p.bookChanges) q.bookChanges = p.bookChanges.filter(b => b.afterWeek < n - 1);
    return q;
  }),
}));
let live = upTo(4);
const who = n => live.players.find(x => x.name === n);
check('real league: under 12 games is still on book',
      live.players.filter(x => x.games < 12)
        .every(x => x.handicap === handicapFor(x.entryAverage, live.scoring)),
      'a handicap drifted before 12 games');
for (const [n, h] of [['Marty Tate', 46], ['Jon Boxwell', 37], ['Spencer Foutz', 0],
                      ['Aaron Jones', 72], ['Butch Finkbeiner', 80], ['Thomas Woody', 56],
                      ['Kamus Thompson', 22], ['Oliver Lawson', 0]]) {
  check('real league: ' + n + ' carries ' + h + ' into week 5, as printed',
        who(n).handicap === h, who(n).handicap);
}

// And against the week-5 sheet, for the handicaps bowled on in week 6. Kamus
// Thompson's 16 comes off 2434 over 12, an average of 202.
live = upTo(5);
check('real league, week 5: under 12 games is still on book',
      live.players.filter(x => x.games < 12)
        .every(x => x.handicap === handicapFor(x.entryAverage, live.scoring)),
      'a handicap drifted before 12 games');
for (const [n, h] of [['Marty Tate', 46], ['Jon Boxwell', 34], ['Aaron Jones', 67],
                      ['Butch Finkbeiner', 77], ['Kamus Thompson', 16], ['Matt Rayfield', 82],
                      ['Michael Eisel', 24], ['Don Speer', 59], ['Michael Kimble', 1],
                      ['Jaydon Phan', 20], ['Mike Davis', 74], ['Steve Smith', 20]]) {
  check('real league: ' + n + ' carries ' + h + ' into week 6, as printed',
        who(n).handicap === h, who(n).handicap);
}

// And against the week-6 sheet: every bowler's pins, games and the handicap
// they carry into week 7, as printed in the roster blocks.
live = upTo(6);
const ROSTER6 = [
  ['Ken Grizzard', 52, 2431, 15], ['Ed Curtis', 59, 2314, 15], ['Marty Tate', 47, 2519, 15],
  ['Rick Goodwin', 63, 2262, 15], ['Paul Presswood', 33, 2199, 12], ['Leon Farmer', 21, 3532, 18],
  ['Jon Boxwell', 34, 3282, 18], ['Terry Cranfield', 34, 2737, 15], ['Tony Bullington', 14, 1810, 9],
  ['Wesley Hicks', 36, 1915, 11], ['Toby Crisp', 13, 3078, 15], ['Wendell Defriece', 14, 3681, 18],
  ['Robbie Defriece', 11, 3731, 18], ['Keith White', 0, 3357, 15], ['Jason Thompson', 52, 2930, 18],
  ['Ben Deloach', 0, 4051, 18], ['Jason Seda-Haas', 23, 2920, 15], ['Darius Thompson', 0, 4204, 18],
  ['Michael Eisel', 24, 1171, 6], ['Steven Monroe', 13, 664, 3], ['Aaron Jones', 63, 2712, 18],
  ['Dale Dutcher', 41, 3139, 18], ['Daryl Blair', 45, 3068, 18], ['Spencer Foutz', 0, 4092, 18],
  ['Cam Miller', 18, 3614, 18], ['Worm Davis', 10, 3745, 18], ['Alex Davis', 0, 4256, 18],
  ['Davis Segui', 17, 3016, 15], ['Jim Sedgwick', 57, 2812, 18], ['James Gruver', 29, 2255, 12],
  ['James Duffee', 27, 2864, 15], ['Steve Smith', 17, 3634, 18], ['Nick Grabe', 47, 3015, 18],
  ['Mike Davis', 72, 2528, 18], ['Starr Jensen', 60, 2764, 18], ['Rodney Benefield', 47, 3023, 18],
  ['Tim Charleson', 31, 3336, 18], ['Darrell Smith', 17, 3629, 18], ['Bobby Bryant', 36, 3224, 18],
  ['Jeremy Malek', 13, 3704, 18], ['Kamus Thompson', 13, 3086, 15], ['John Jenner', 18, 3606, 18],
  ['Derek Banther', 11, 3742, 18], ['Josh Bomboy', 15, 3664, 18], ['Josh Malek', 32, 2767, 15],
  ['Jimmy Malek', 18, 3002, 15], ['John Smeltzer', 27, 2850, 15], ['Randy Dockery', 33, 2750, 15],
  ['Cody LaCroix', 8, 3814, 18], ['Jayson Scoggins', 12, 3099, 15], ['Shayne Terry', 8, 3807, 18],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 5, 3223, 15],
  ['Lynn Collins', 18, 3604, 18], ['Chris Neal', 0, 2674, 12], ['Steven Adler', 0, 3962, 18],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 48, 2998, 18], ['Mitchell Mayo', 9, 3795, 18],
  ['Duane Mayo', 50, 2961, 18], ['Mark Youngblood', 9, 3786, 18], ['Hunter Moffitt', 10, 3754, 18],
  ['Chris Daughtry', 0, 4010, 18], ['Cameron Compton', 10, 3752, 18], ['Briton Helton', 6, 1280, 6],
  ['John Linan', 66, 2633, 18], ['Stan Stinnett', 46, 3024, 18], ['Matt Linan', 25, 2892, 15],
  ['Stonewall Stinnett', 14, 3682, 18], ['Hamilton Hickman', 39, 2117, 12], ['Ken Ellis', 51, 2940, 18],
  ['Richard Simpson', 36, 2699, 15], ['Joey Zinn', 36, 3232, 18], ['Butch Finkbeiner', 77, 2423, 18],
  ['Treifor Grant', 69, 2591, 18], ['Paul Queen', 70, 2563, 18], ['Jerry Lance', 48, 1994, 12],
  ['Bill Rogers', 52, 945, 6], ['Tanner Collins', 29, 2809, 15], ['Chuck Broesche', 59, 2789, 18],
  ['Mark Thompson', 18, 2409, 12], ['Jared King', 0, 3331, 15], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 53, 2904, 18], ['Thomas Woody', 58, 2806, 18], ['Tim Berthianne', 26, 3453, 18],
  ['Joe Morgan', 14, 3063, 15], ['Coty Rymer', 0, 4057, 18], ['Sam Hunter', 32, 3321, 18],
  ['Todd Deluca', 35, 3270, 18], ['Matt Clark', 50, 2462, 15], ['Porky Davis', 13, 3696, 18],
  ['Bryant Johns', 29, 2812, 15], ['Tanner Kincaid', 13, 580, 3], ['Lenny Kersten', 19, 2982, 15],
  ['Al Vietor', 54, 2896, 18], ['Matt Rayfield', 82, 2319, 18], ['Jimmy Campbell', 45, 3061, 18],
  ['Tyler Green', 55, 2848, 18], ['Aaron White', 5, 3218, 15], ['Michael Shipley', 0, 4071, 18],
  ['Oliver Lawson', 0, 3362, 15], ['Jason Day', 0, 4157, 18], ['Grant Benton', 10, 648, 3],
  ['Chad Clark', 31, 1646, 9], ['Don Dansby', 37, 1070, 6], ['John Hancock', 0, 2857, 12],
  ['Michael Kimble', 1, 654, 3], ['Bryan Martin', 11, 2487, 12], ['Jaydon Phan', 20, 591, 3],
  ['Matthew Spicer', 0, 3388, 15], ['Dave Terhune', 46, 506, 3],
];
const off7 = ROSTER6.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 6: all ' + ROSTER6.length + ' bowlers\' pins, games and week-7 handicaps match the sheet',
      !off7.length, off7.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-7 sheet.
live = upTo(7);
const ROSTER7 = [
  ['Ken Grizzard', 51, 2947, 18], ['Ed Curtis', 59, 2314, 15], ['Marty Tate', 51, 2948, 18],
  ['Rick Goodwin', 62, 2733, 18], ['Paul Presswood', 38, 2667, 15], ['Leon Farmer', 23, 4090, 21],
  ['Jon Boxwell', 33, 3844, 21], ['Terry Cranfield', 36, 3225, 18], ['Tony Bullington', 14, 1810, 9],
  ['Wesley Hicks', 40, 2635, 15], ['Toby Crisp', 13, 3696, 18], ['Wendell Defriece', 14, 4297, 21],
  ['Robbie Defriece', 14, 4290, 21], ['Keith White', 0, 4070, 18], ['Jason Thompson', 52, 3409, 21],
  ['Ben Deloach', 0, 4749, 21], ['Jason Seda-Haas', 18, 3616, 18], ['Darius Thompson', 0, 4738, 21],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 63, 2712, 18], ['Dale Dutcher', 44, 3600, 21],
  ['Daryl Blair', 45, 3565, 21], ['Spencer Foutz', 0, 4786, 21], ['Cam Miller', 22, 4104, 21],
  ['Worm Davis', 12, 4343, 21], ['Alex Davis', 0, 4983, 21], ['Davis Segui', 18, 3610, 18],
  ['Jim Sedgwick', 55, 3318, 21], ['James Gruver', 34, 2743, 15], ['James Duffee', 27, 2864, 15],
  ['Steve Smith', 17, 3634, 18], ['Nick Grabe', 46, 3534, 21], ['Mike Davis', 70, 2999, 21],
  ['Starr Jensen', 59, 3251, 21], ['Rodney Benefield', 50, 3460, 21], ['Tim Charleson', 35, 3810, 21],
  ['Darrell Smith', 21, 4125, 21], ['Bobby Bryant', 35, 3801, 21], ['Jeremy Malek', 16, 4249, 21],
  ['Kamus Thompson', 11, 3735, 18], ['John Jenner', 18, 4218, 21], ['Derek Banther', 10, 4376, 21],
  ['Josh Bomboy', 13, 4319, 21], ['Josh Malek', 39, 3185, 18], ['Jimmy Malek', 15, 3664, 18],
  ['John Smeltzer', 23, 3509, 18], ['Randy Dockery', 36, 3233, 18], ['Cody LaCroix', 8, 4433, 21],
  ['Jayson Scoggins', 10, 3761, 18], ['Shayne Terry', 8, 4443, 21], ['Scott Shafer', 11, 621, 3],
  ['Josh Rodda', 43, 516, 3], ['Chad Green', 5, 3861, 18], ['Lynn Collins', 10, 4375, 21],
  ['Chris Neal', 0, 3165, 14], ['Steven Adler', 0, 4240, 19], ['Zach Price', 10, 624, 3],
  ['Yogi Cabrera', 46, 3534, 21], ['Mitchell Mayo', 7, 4468, 21], ['Duane Mayo', 48, 3492, 21],
  ['Mark Youngblood', 10, 4373, 21], ['Hunter Moffitt', 11, 4359, 21], ['Chris Daughtry', 0, 4622, 21],
  ['Cameron Compton', 6, 4493, 21], ['Briton Helton', 6, 1894, 9], ['John Linan', 64, 3109, 21],
  ['Stan Stinnett', 45, 3554, 21], ['Matt Linan', 25, 2892, 15], ['Stonewall Stinnett', 13, 4312, 21],
  ['Hamilton Hickman', 45, 2559, 15], ['Ken Ellis', 48, 3503, 21], ['Richard Simpson', 35, 3258, 18],
  ['Joey Zinn', 38, 3723, 21], ['Butch Finkbeiner', 75, 2859, 21], ['Treifor Grant', 69, 3003, 21],
  ['Paul Queen', 72, 2936, 21], ['Jerry Lance', 46, 2522, 15], ['Bill Rogers', 52, 945, 6],
  ['Tanner Collins', 26, 3455, 18], ['Chuck Broesche', 60, 3226, 21], ['Mark Thompson', 15, 3049, 15],
  ['Jared King', 5, 3864, 18], ['Jacob Brown', 11, 729, 3], ['Jesse Cabrera', 53, 3394, 21],
  ['Thomas Woody', 56, 3307, 21], ['Tim Berthianne', 26, 3453, 18], ['Joe Morgan', 18, 3607, 18],
  ['Keith Jackson', 14, 613, 3], ['Coty Rymer', 0, 4729, 21], ['Sam Hunter', 29, 3935, 21],
  ['Todd Deluca', 35, 3813, 21], ['Matt Clark', 51, 2934, 18], ['Porky Davis', 14, 4297, 21],
  ['Bryant Johns', 30, 3355, 18], ['Dave Terhune', 19, 1102, 6], ['Lenny Kersten', 16, 3649, 18],
  ['John Hancock', 0, 2857, 12], ['Al Vietor', 51, 3423, 21], ['Matt Rayfield', 80, 2760, 21],
  ['Jimmy Campbell', 45, 3586, 21], ['Tyler Green', 58, 3271, 21], ['Aaron White', 9, 3786, 18],
  ['Michael Shipley', 0, 4777, 21], ['Jason Day', 0, 4821, 21], ['Oliver Lawson', 0, 4076, 18],
  ['Grant Benton', 10, 1283, 6], ['John Brogdon', 21, 588, 3], ['Chad Clark', 31, 1646, 9],
  ['Don Dansby', 28, 1692, 9], ['Michael Kimble', 1, 654, 3], ['Tanner Kincaid', 13, 580, 3],
  ['Bryan Martin', 11, 2487, 12], ['Steven Monroe', 13, 664, 3], ['Jaydon Phan', 20, 591, 3],
  ['Matthew Spicer', 0, 3968, 18],
];
const offR7 = ROSTER7.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 7: all ' + ROSTER7.length + ' bowlers\' pins, games and week-8 handicaps match the sheet',
      !offR7.length, offR7.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-8 sheet.
live = upTo(8);
const ROSTER8 = [
  ['Ken Grizzard', 52, 3405, 21], ['Ed Curtis', 59, 2314, 15], ['Marty Tate', 53, 3399, 21],
  ['Rick Goodwin', 65, 3103, 21], ['Paul Presswood', 38, 3202, 18], ['Leon Farmer', 23, 4090, 21],
  ['Jon Boxwell', 31, 4460, 24], ['Terry Cranfield', 36, 3776, 21], ['Tony Bullington', 16, 2432, 12],
  ['Wesley Hicks', 36, 3235, 18], ['Toby Crisp', 13, 4312, 21], ['Wendell Defriece', 17, 4846, 24],
  ['Robbie Defriece', 13, 4930, 24], ['Keith White', 0, 4761, 21], ['Jason Thompson', 52, 3891, 24],
  ['Ben Deloach', 0, 5392, 24], ['Jason Seda-Haas', 16, 4248, 21], ['Darius Thompson', 0, 5325, 24],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 59, 3243, 21], ['Dale Dutcher', 44, 4121, 24],
  ['Daryl Blair', 48, 3994, 24], ['Spencer Foutz', 0, 5460, 24], ['Cam Miller', 24, 4637, 24],
  ['Worm Davis', 11, 4970, 24], ['Alex Davis', 0, 5694, 24], ['Davis Segui', 18, 4207, 21],
  ['Jim Sedgwick', 57, 3758, 24], ['James Gruver', 34, 3284, 18], ['James Duffee', 27, 2864, 15],
  ['Steve Smith', 17, 4224, 21], ['Nick Grabe', 48, 3984, 24], ['Mike Davis', 69, 3433, 24],
  ['Starr Jensen', 56, 3788, 24], ['Rodney Benefield', 50, 3942, 24], ['Tim Charleson', 33, 4405, 24],
  ['Darrell Smith', 23, 4663, 24], ['Bobby Bryant', 34, 4383, 24], ['Jeremy Malek', 15, 4895, 24],
  ['Kamus Thompson', 10, 4372, 21], ['John Jenner', 19, 4758, 24], ['Derek Banther', 14, 4918, 24],
  ['Josh Bomboy', 10, 5006, 24], ['Josh Malek', 39, 3185, 18], ['Jimmy Malek', 14, 4293, 21],
  ['John Smeltzer', 22, 4115, 21], ['Randy Dockery', 34, 3839, 21], ['Cody LaCroix', 6, 5135, 24],
  ['Jayson Scoggins', 10, 3761, 18], ['Shayne Terry', 6, 5135, 24], ['Scott Shafer', 11, 621, 3],
  ['Josh Rodda', 43, 516, 3], ['Chad Green', 1, 4579, 21], ['Lynn Collins', 8, 5076, 24],
  ['Chris Neal', 0, 3816, 17], ['Steven Adler', 0, 4240, 19], ['Zach Price', 10, 624, 3],
  ['Yogi Cabrera', 45, 4072, 24], ['Mitchell Mayo', 3, 5193, 24], ['Duane Mayo', 49, 3971, 24],
  ['Mark Youngblood', 9, 5019, 24], ['Hunter Moffitt', 11, 4359, 21], ['Chris Daughtry', 0, 5280, 24],
  ['Cameron Compton', 6, 5132, 24], ['Briton Helton', 6, 2561, 12], ['John Linan', 64, 3559, 24],
  ['Stan Stinnett', 47, 4024, 24], ['Matt Linan', 25, 3458, 18], ['Stonewall Stinnett', 17, 4837, 24],
  ['Hamilton Hickman', 44, 3079, 18], ['Ken Ellis', 49, 3972, 24], ['Richard Simpson', 35, 3817, 21],
  ['Joey Zinn', 39, 4226, 24], ['Butch Finkbeiner', 76, 3242, 24], ['Treifor Grant', 69, 3447, 24],
  ['Paul Queen', 76, 3256, 24], ['Jerry Lance', 46, 2522, 15], ['Bill Rogers', 52, 945, 6],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 18, 4179, 21], ['Chuck Broesche', 60, 3694, 24],
  ['Mark Thompson', 14, 3673, 18], ['Jared King', 1, 4593, 21], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 53, 3871, 24], ['Thomas Woody', 56, 3791, 24], ['Tim Berthianne', 26, 3453, 18],
  ['Joe Morgan', 20, 4152, 21], ['Keith Jackson', 11, 1243, 6], ['Coty Rymer', 0, 5540, 24],
  ['Sam Hunter', 30, 4469, 24], ['Todd Deluca', 34, 4371, 24], ['Matt Clark', 48, 3495, 21],
  ['Porky Davis', 14, 4297, 21], ['Bryant Johns', 31, 3898, 21], ['Dave Terhune', 19, 1648, 9],
  ['Lenny Kersten', 16, 4252, 21], ['John Hancock', 0, 3613, 15], ['Al Vietor', 52, 3907, 24],
  ['Matt Rayfield', 77, 3230, 24], ['Jimmy Campbell', 45, 3586, 21], ['Tyler Green', 58, 3735, 24],
  ['Aaron White', 7, 4458, 21], ['Michael Shipley', 0, 5412, 24], ['Jason Day', 0, 5523, 24],
  ['Oliver Lawson', 0, 4770, 21], ['Grant Benton', 10, 1778, 9], ['John Brogdon', 21, 588, 3],
  ['Chad Clark', 38, 2128, 12], ['Don Dansby', 30, 2237, 12], ['Michael Kimble', 16, 1214, 6],
  ['Tanner Kincaid', 13, 580, 3], ['Bryan Martin', 16, 3031, 15], ['Steven Monroe', 13, 664, 3],
  ['Jaydon Phan', 20, 591, 3], ['Matthew Spicer', 0, 4613, 21],
];
const offR8 = ROSTER8.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 8: all ' + ROSTER8.length + ' bowlers\' pins, games and week-9 handicaps match the sheet',
      !offR8.length, offR8.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-9 sheet.
live = upTo(9);
const ROSTER9 = [
  ['Ken Grizzard', 51, 3931, 24], ['Ed Curtis', 61, 2749, 18], ['Marty Tate', 51, 3927, 24],
  ['Rick Goodwin', 65, 3103, 21], ['Paul Presswood', 38, 3731, 21], ['Leon Farmer', 23, 4667, 24],
  ['Jon Boxwell', 33, 4954, 27], ['Terry Cranfield', 35, 4357, 24], ['Tony Bullington', 16, 2432, 12],
  ['Wesley Hicks', 33, 3843, 21], ['Toby Crisp', 14, 4904, 24], ['Wendell Defriece', 16, 5478, 27],
  ['Robbie Defriece', 15, 5487, 27], ['Keith White', 0, 5353, 24], ['Jason Thompson', 52, 4389, 27],
  ['Ben Deloach', 0, 5946, 27], ['Jason Seda-Haas', 17, 4831, 24], ['Darius Thompson', 2, 5870, 27],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 59, 3243, 21], ['Dale Dutcher', 43, 4653, 27],
  ['Daryl Blair', 49, 4473, 27], ['Spencer Foutz', 0, 5460, 24], ['Cam Miller', 22, 5270, 27],
  ['Worm Davis', 9, 5669, 27], ['Alex Davis', 0, 6349, 27], ['Benson Colburn', 0, 709, 3],
  ['Davis Segui', 22, 4692, 24], ['Jim Sedgwick', 56, 4264, 27], ['James Gruver', 33, 3845, 21],
  ['James Duffee', 22, 3515, 18], ['Steve Smith', 15, 4876, 24], ['Nick Grabe', 48, 4508, 27],
  ['Mike Davis', 69, 3867, 27], ['Starr Jensen', 53, 4355, 27], ['Rodney Benefield', 47, 4525, 27],
  ['Tim Charleson', 31, 5006, 27], ['Darrell Smith', 27, 5152, 27], ['Bobby Bryant', 34, 4929, 27],
  ['Jeremy Malek', 14, 5522, 27], ['Kamus Thompson', 9, 5017, 24], ['John Jenner', 20, 5342, 27],
  ['Derek Banther', 9, 5658, 27], ['Josh Bomboy', 9, 5643, 27], ['Josh Malek', 38, 3732, 21],
  ['Jimmy Malek', 13, 4920, 24], ['John Smeltzer', 26, 4604, 24], ['Randy Dockery', 34, 4369, 24],
  ['Cody LaCroix', 6, 5769, 27], ['Jayson Scoggins', 10, 3761, 18], ['Shayne Terry', 5, 5785, 27],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 5320, 24],
  ['Lynn Collins', 6, 5762, 27], ['Chris Neal', 0, 4403, 20], ['Steven Adler', 0, 5013, 22],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 43, 4658, 27], ['Mitchell Mayo', 4, 5807, 27],
  ['Duane Mayo', 48, 4497, 27], ['Mark Youngblood', 7, 5732, 27], ['Hunter Moffitt', 8, 5067, 24],
  ['Chris Daughtry', 1, 5896, 27], ['Cameron Compton', 6, 5756, 27], ['Briton Helton', 6, 2561, 12],
  ['John Brooks', 9, 627, 3], ['John Linan', 64, 4016, 27], ['Stan Stinnett', 48, 4491, 27],
  ['Matt Linan', 27, 3986, 21], ['Stonewall Stinnett', 16, 5456, 27], ['Hamilton Hickman', 44, 3079, 18],
  ['Ken Ellis', 50, 4447, 27], ['Richard Simpson', 36, 4317, 24], ['Joey Zinn', 40, 4745, 27],
  ['Avery Rhoden', 0, 722, 3], ['Butch Finkbeiner', 74, 3704, 27], ['Treifor Grant', 70, 3837, 27],
  ['Paul Queen', 76, 3662, 27], ['Jerry Lance', 50, 2953, 18], ['Bill Rogers', 52, 945, 6],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 20, 4739, 24], ['Chuck Broesche', 59, 4159, 27],
  ['Mark Thompson', 16, 4249, 21], ['Jared King', 0, 5265, 24], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 50, 4451, 27], ['Thomas Woody', 54, 4304, 27], ['Tim Berthianne', 23, 4090, 21],
  ['Joe Morgan', 22, 4700, 24], ['Keith Jackson', 11, 1243, 6], ['Coty Rymer', 0, 6172, 27],
  ['Sam Hunter', 29, 5070, 27], ['Todd Deluca', 34, 4371, 24], ['Matt Clark', 52, 3894, 24],
  ['Porky Davis', 11, 4977, 24], ['Bryant Johns', 33, 4399, 24], ['Dave Terhune', 31, 2222, 12],
  ['Lenny Kersten', 17, 4839, 24], ['John Hancock', 0, 4249, 18], ['Al Vietor', 52, 4390, 27],
  ['Matt Rayfield', 77, 3633, 27], ['Jimmy Campbell', 46, 4033, 24], ['Tyler Green', 58, 4209, 27],
  ['Aaron White', 9, 5055, 24], ['Michael Shipley', 0, 6113, 27], ['Jason Day', 0, 6188, 27],
  ['Oliver Lawson', 0, 5398, 24], ['Grant Benton', 10, 1778, 9], ['John Brogdon', 21, 1177, 6],
  ['Chad Clark', 38, 2128, 12], ['Don Dansby', 30, 2237, 12], ['Michael Kimble', 16, 1214, 6],
  ['Tanner Kincaid', 13, 580, 3], ['Bryan Martin', 11, 3740, 18], ['Steven Monroe', 13, 664, 3],
  ['Jaydon Phan', 20, 591, 3], ['Matthew Spicer', 0, 5257, 24],
];
const offR9 = ROSTER9.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 9: all ' + ROSTER9.length + ' bowlers\' pins, games and week-10 handicaps match the sheet',
      !offR9.length, offR9.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-10 sheet. (Don Speer is left out: the sheet keeps his three
// games as a temporary sub, 462 over 3, apart from the 922 over 6 on his team's roster.)
live = upTo(10);
const ROSTER10 = [
  ['Ken Grizzard', 51, 4406, 27], ['Ed Curtis', 63, 3153, 21], ['Rick Goodwin', 64, 3565, 24],
  ['Paul Presswood', 36, 4313, 24], ['Marty Tate', 52, 4397, 27], ['Leon Farmer', 23, 5263, 27],
  ['Jon Boxwell', 33, 5513, 30], ['Terry Cranfield', 32, 4972, 27], ['Tony Bullington', 16, 2432, 12],
  ['Wesley Hicks', 32, 4416, 24], ['Toby Crisp', 13, 5555, 27], ['Wendell Defriece', 12, 6193, 30],
  ['Robbie Defriece', 14, 6141, 30], ['Keith White', 0, 6001, 27], ['Jason Thompson', 54, 4826, 30],
  ['Ben Deloach', 0, 6573, 30], ['Jason Seda-Haas', 18, 5414, 27], ['Darius Thompson', 2, 6523, 30],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 59, 3708, 24], ['Dale Dutcher', 44, 5146, 30],
  ['Daryl Blair', 50, 4932, 30], ['Spencer Foutz', 0, 6086, 27], ['Cam Miller', 21, 5887, 30],
  ['Worm Davis', 7, 6366, 30], ['Alex Davis', 0, 7014, 30], ['Benson Colburn', 0, 1368, 6],
  ['Davis Segui', 25, 5205, 27], ['Jim Sedgwick', 52, 4868, 30], ['James Gruver', 35, 4366, 24],
  ['James Duffee', 24, 4062, 21], ['Steve Smith', 17, 5436, 27], ['Nick Grabe', 51, 4896, 30],
  ['Mike Davis', 69, 4311, 30], ['Starr Jensen', 51, 4919, 30], ['Rodney Benefield', 46, 5061, 30],
  ['Tim Charleson', 30, 5607, 30], ['Darrell Smith', 27, 5682, 30], ['Bobby Bryant', 32, 5539, 30],
  ['Jeremy Malek', 13, 6167, 30], ['Kamus Thompson', 9, 5682, 27], ['John Jenner', 20, 5914, 30],
  ['Derek Banther', 9, 6299, 30], ['Josh Bomboy', 10, 6260, 30], ['Josh Malek', 36, 4298, 24],
  ['Jimmy Malek', 15, 5487, 27], ['John Smeltzer', 23, 5240, 27], ['Randy Dockery', 35, 4889, 27],
  ['Cody LaCroix', 3, 6489, 30], ['Jayson Scoggins', 5, 4512, 21], ['Shayne Terry', 5, 6444, 30],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 5934, 27],
  ['Lynn Collins', 5, 6446, 30], ['Chris Neal', 0, 5131, 23], ['Steven Adler', 0, 5688, 25],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 45, 5112, 30], ['Mitchell Mayo', 4, 5807, 27],
  ['Duane Mayo', 48, 4988, 30], ['Mark Youngblood', 9, 6299, 30], ['Hunter Moffitt', 7, 5749, 27],
  ['Chris Daughtry', 1, 5896, 27], ['Cameron Compton', 4, 6464, 30], ['Briton Helton', 0, 3320, 15],
  ['John Brooks', 9, 627, 3], ['John Linan', 63, 4472, 30], ['Stan Stinnett', 48, 5008, 30],
  ['Matt Linan', 27, 3986, 21], ['Stonewall Stinnett', 18, 6016, 30], ['Hamilton Hickman', 47, 3525, 21],
  ['Ken Ellis', 50, 4938, 30], ['Richard Simpson', 34, 4925, 27], ['Joey Zinn', 40, 5259, 30],
  ['Avery Rhoden', 0, 1437, 6], ['Butch Finkbeiner', 75, 4097, 30], ['Treifor Grant', 71, 4256, 30],
  ['Paul Queen', 75, 4095, 30], ['Jerry Lance', 51, 3441, 21], ['Bill Rogers', 52, 945, 6],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 19, 5366, 27], ['Chuck Broesche', 55, 4751, 30],
  ['Mark Thompson', 17, 4839, 24], ['Jared King', 0, 5957, 27], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 51, 4899, 30], ['Thomas Woody', 54, 4791, 30], ['Tim Berthianne', 27, 4555, 24],
  ['Joe Morgan', 22, 5276, 27], ['Keith Jackson', 11, 1243, 6], ['Coty Rymer', 0, 6735, 30],
  ['Sam Hunter', 28, 5667, 30], ['Todd Deluca', 34, 4371, 24], ['Matt Clark', 54, 4300, 27],
  ['Porky Davis', 11, 5591, 27], ['Bryant Johns', 36, 4883, 27], ['Dave Terhune', 32, 2774, 15],
  ['Lenny Kersten', 17, 5433, 27], ['John Hancock', 0, 4249, 18], ['Al Vietor', 52, 4390, 27],
  ['Matt Rayfield', 74, 4132, 30], ['Jimmy Campbell', 45, 4580, 27], ['Tyler Green', 55, 4746, 30],
  ['Aaron White', 10, 5633, 27], ['Michael Shipley', 0, 6113, 27], ['Jason Day', 0, 6949, 30],
  ['Oliver Lawson', 0, 5398, 24], ['James Campbell', 13, 617, 3], ['Grant Benton', 10, 1778, 9],
  ['John Brogdon', 21, 1177, 6], ['Chad Clark', 38, 2128, 12], ['Don Dansby', 28, 2831, 15],
  ['Michael Kimble', 17, 1811, 9], ['Tanner Kincaid', 13, 580, 3], ['Bryan Martin', 14, 4294, 21],
  ['Steven Monroe', 13, 664, 3], ['Jaydon Phan', 20, 591, 3], ['Matthew Spicer', 0, 5958, 27],
];
const offR10 = ROSTER10.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 10: all ' + ROSTER10.length + ' bowlers\' pins, games and week-11 handicaps match the sheet',
      !offR10.length, offR10.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-12 sheet (the 11/24 night in between is held as totals). Don Speer is left out, as before.
live = upTo(12);
const ROSTER12 = [
  ['Ken Grizzard', 52, 4883, 30], ['Ed Curtis', 61, 4125, 27], ['Rick Goodwin', 63, 4475, 30],
  ['Paul Presswood', 38, 4804, 27], ['Marty Tate', 51, 5400, 33], ['Leon Farmer', 21, 6469, 33],
  ['Jon Boxwell', 34, 6021, 33], ['Terry Cranfield', 31, 6134, 33], ['Tony Bullington', 16, 3650, 18],
  ['Wesley Hicks', 29, 5071, 27], ['Toby Crisp', 12, 6829, 33], ['Wendell Defriece', 9, 7591, 36],
  ['Robbie Defriece', 15, 7327, 36], ['Keith White', 0, 7420, 33], ['Jason Thompson', 53, 5805, 36],
  ['Ben Deloach', 5, 7727, 36], ['Jason Seda-Haas', 14, 6745, 33], ['Darius Thompson', 0, 7893, 36],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 61, 4587, 30], ['Dale Dutcher', 44, 5673, 33],
  ['Daryl Blair', 50, 5925, 36], ['Spencer Foutz', 0, 6757, 30], ['Cam Miller', 17, 7261, 36],
  ['Worm Davis', 9, 7529, 36], ['Alex Davis', 0, 8376, 36], ['Benson Colburn', 3, 1950, 9],
  ['Davis Segui', 22, 5851, 30], ['Jim Sedgwick', 52, 5853, 36], ['James Gruver', 35, 5446, 30],
  ['James Duffee', 24, 4062, 21], ['Steve Smith', 15, 6116, 30], ['Nick Grabe', 51, 5379, 33],
  ['Mike Davis', 69, 5152, 36], ['Starr Jensen', 54, 5759, 36], ['Rodney Benefield', 45, 6144, 36],
  ['Tim Charleson', 28, 6792, 36], ['Darrell Smith', 29, 6743, 36], ['Bobby Bryant', 32, 6626, 36],
  ['Jeremy Malek', 13, 6784, 33], ['Kamus Thompson', 9, 6914, 33], ['John Jenner', 18, 6567, 33],
  ['Derek Banther', 9, 7539, 36], ['Josh Bomboy', 9, 7563, 36], ['Josh Malek', 34, 4940, 27],
  ['Jimmy Malek', 10, 6871, 33], ['John Smeltzer', 25, 6360, 33], ['Randy Dockery', 36, 5416, 30],
  ['Cody LaCroix', 1, 7209, 33], ['Jayson Scoggins', 2, 5862, 27], ['Shayne Terry', 8, 7606, 36],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 7379, 33],
  ['Lynn Collins', 4, 7755, 36], ['Chris Neal', 0, 5795, 26], ['Steven Adler', 0, 7064, 31],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 43, 6207, 36], ['Mitchell Mayo', 5, 7076, 33],
  ['Duane Mayo', 47, 6031, 36], ['Mark Youngblood', 8, 6967, 33], ['Hunter Moffitt', 3, 6503, 30],
  ['Chris Daughtry', 4, 6455, 30], ['Cameron Compton', 1, 7854, 36], ['Briton Helton', 0, 3951, 18],
  ['John Brooks', 9, 627, 3], ['John Linan', 60, 5510, 36], ['Stan Stinnett', 48, 5988, 36],
  ['Matt Linan', 28, 4516, 24], ['Stonewall Stinnett', 19, 7143, 36], ['Hamilton Hickman', 47, 4027, 24],
  ['Ken Ellis', 52, 5853, 36], ['Richard Simpson', 34, 6007, 33], ['Joey Zinn', 39, 6368, 36],
  ['Avery Rhoden', 0, 2043, 9], ['Butch Finkbeiner', 75, 4929, 36], ['Treifor Grant', 67, 5223, 36],
  ['Paul Queen', 73, 4992, 36], ['Jerry Lance', 54, 3851, 24], ['Bill Rogers', 52, 1449, 9],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 17, 6662, 33], ['Chuck Broesche', 54, 5736, 36],
  ['Mark Thompson', 10, 6240, 30], ['Jared King', 2, 7186, 33], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 51, 5879, 36], ['Thomas Woody', 55, 5241, 33], ['Tim Berthianne', 32, 5543, 30],
  ['Joe Morgan', 22, 5861, 30], ['Keith Jackson', 13, 2466, 12], ['Coty Rymer', 0, 7425, 33],
  ['Sam Hunter', 28, 6774, 36], ['Todd Deluca', 36, 5417, 30], ['Matt Clark', 54, 4814, 30],
  ['Porky Davis', 11, 6215, 30], ['Bryant Johns', 34, 6008, 33], ['Dave Terhune', 26, 4012, 21],
  ['Lenny Kersten', 19, 6553, 33], ['John Hancock', 0, 5643, 24], ['Al Vietor', 52, 4390, 27],
  ['Matt Rayfield', 74, 4947, 36], ['Jimmy Campbell', 45, 5586, 33], ['Tyler Green', 54, 5780, 36],
  ['Aaron White', 10, 6890, 33], ['Michael Shipley', 0, 7518, 33], ['Jason Day', 0, 8180, 36],
  ['Oliver Lawson', 0, 6752, 30], ['James Campbell', 13, 617, 3], ['Grant Benton', 12, 3091, 15],
  ['John Brogdon', 21, 1177, 6], ['Chad Clark', 37, 2672, 15], ['Don Dansby', 27, 4005, 21],
  ['Michael Kimble', 15, 2442, 12], ['Tanner Kincaid', 13, 580, 3], ['Bryan Martin', 14, 5524, 27],
  ['Scott Martin', 33, 657, 3], ['Steven Monroe', 13, 664, 3], ['Jaydon Phan', 20, 591, 3],
  ['Jason Richards', 26, 574, 3], ['Matthew Spicer', 0, 6594, 30],
];
const offR12 = ROSTER12.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 12: all ' + ROSTER12.length + ' bowlers\' pins, games and week-13 handicaps match the sheet',
      !offR12.length, offR12.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-13 sheet. Don Speer is left out, as before.
live = upTo(13);
const ROSTER13 = [
  ['Ken Grizzard', 50, 5414, 33], ['Ed Curtis', 61, 4125, 27], ['Rick Goodwin', 63, 4475, 30],
  ['Paul Presswood', 39, 5291, 30], ['Marty Tate', 49, 5950, 36], ['Leon Farmer', 20, 7106, 36],
  ['Jon Boxwell', 33, 6612, 36], ['Terry Cranfield', 33, 6606, 36], ['Tony Bullington', 16, 3650, 18],
  ['Wesley Hicks', 29, 5617, 30], ['Toby Crisp', 12, 7417, 36], ['Wendell Defriece', 8, 8236, 39],
  ['Robbie Defriece', 14, 7980, 39], ['Keith White', 0, 8042, 36], ['Jason Thompson', 53, 6294, 39],
  ['Ben Deloach', 4, 8397, 39], ['Jason Seda-Haas', 11, 7462, 36], ['Darius Thompson', 0, 8586, 39],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 61, 5027, 33], ['Dale Dutcher', 44, 5673, 33],
  ['Daryl Blair', 50, 6420, 39], ['Spencer Foutz', 0, 6757, 30], ['Cam Miller', 17, 7863, 39],
  ['Worm Davis', 9, 8183, 39], ['Alex Davis', 0, 9094, 39], ['Benson Colburn', 3, 1950, 9],
  ['Davis Segui', 26, 6334, 33], ['Jim Sedgwick', 52, 5853, 36], ['James Gruver', 35, 5446, 30],
  ['James Duffee', 25, 4626, 24], ['Steve Smith', 17, 6648, 33], ['Nick Grabe', 51, 5900, 36],
  ['Mike Davis', 67, 5662, 39], ['Starr Jensen', 54, 5759, 36], ['Rodney Benefield', 45, 6641, 39],
  ['Tim Charleson', 29, 7325, 39], ['Darrell Smith', 29, 7302, 39], ['Bobby Bryant', 31, 7223, 39],
  ['Jeremy Malek', 15, 7340, 36], ['Kamus Thompson', 11, 7468, 36], ['John Jenner', 18, 7195, 36],
  ['Derek Banther', 9, 8171, 39], ['Josh Bomboy', 9, 8194, 39], ['Josh Malek', 35, 5448, 30],
  ['Jimmy Malek', 11, 7467, 36], ['John Smeltzer', 26, 6900, 36], ['Randy Dockery', 36, 5930, 33],
  ['Cody LaCroix', 0, 7892, 36], ['Jayson Scoggins', 4, 6462, 30], ['Shayne Terry', 8, 8247, 39],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 8050, 36],
  ['Lynn Collins', 4, 8396, 39], ['Chris Neal', 0, 6472, 29], ['Steven Adler', 0, 7735, 34],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 45, 6661, 39], ['Mitchell Mayo', 4, 7755, 36],
  ['Duane Mayo', 46, 6582, 39], ['Mark Youngblood', 9, 7531, 36], ['Hunter Moffitt', 3, 6503, 30],
  ['Chris Daughtry', 4, 6455, 30], ['Cameron Compton', 0, 8579, 39], ['Briton Helton', 0, 4720, 21],
  ['John Brooks', 9, 627, 3], ['John Linan', 62, 5915, 39], ['Stan Stinnett', 50, 6418, 39],
  ['Matt Linan', 29, 5055, 27], ['Stonewall Stinnett', 21, 7682, 39], ['Hamilton Hickman', 48, 4505, 27],
  ['Ken Ellis', 51, 6364, 39], ['Richard Simpson', 36, 6490, 36], ['Joey Zinn', 35, 7064, 39],
  ['Avery Rhoden', 0, 2043, 9], ['Butch Finkbeiner', 76, 5281, 39], ['Treifor Grant', 69, 5609, 39],
  ['Paul Queen', 71, 5505, 39], ['Jerry Lance', 54, 3851, 24], ['Bill Rogers', 51, 1957, 12],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 16, 7284, 36], ['Chuck Broesche', 54, 6241, 39],
  ['Mark Thompson', 12, 6816, 33], ['Jared King', 2, 7819, 36], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 51, 5879, 36], ['Thomas Woody', 54, 5729, 36], ['Tim Berthianne', 32, 6095, 33],
  ['Joe Morgan', 19, 6535, 33], ['Keith Jackson', 10, 3124, 15], ['Coty Rymer', 0, 8087, 36],
  ['Sam Hunter', 28, 7349, 39], ['Todd Deluca', 36, 5937, 33], ['Matt Clark', 50, 5434, 33],
  ['Porky Davis', 9, 6901, 33], ['Bryant Johns', 36, 6462, 36], ['Dave Terhune', 26, 4585, 24],
  ['Lenny Kersten', 19, 7160, 36], ['John Hancock', 0, 5643, 24], ['Al Vietor', 51, 4910, 30],
  ['Matt Rayfield', 74, 5356, 39], ['Jimmy Campbell', 45, 6144, 36], ['Tyler Green', 53, 6307, 39],
  ['Aaron White', 9, 7557, 36], ['Michael Shipley', 0, 8186, 36], ['Jason Day', 0, 8916, 39],
  ['Oliver Lawson', 0, 7433, 33], ['James Campbell', 13, 617, 3], ['Grant Benton', 12, 3091, 15],
  ['John Brogdon', 21, 1177, 6], ['Chad Clark', 37, 2672, 15], ['Don Dansby', 25, 4619, 24],
  ['Michael Kimble', 15, 2442, 12], ['Tanner Kincaid', 13, 580, 3], ['Bryan Martin', 14, 5524, 27],
  ['Scott Martin', 33, 657, 3], ['Steven Monroe', 13, 664, 3], ['Jaydon Phan', 20, 591, 3],
  ['Jason Richards', 12, 1241, 6], ['Matthew Spicer', 0, 6594, 30],
];
const offR13 = ROSTER13.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 13: all ' + ROSTER13.length + ' bowlers\' pins, games and week-14 handicaps match the sheet',
      !offR13.length, offR13.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-14 sheet (pages 2-4: every rostered bowler; the substitutes page was not sent).
live = upTo(14);
const ROSTER14 = [
  ['Ken Grizzard', 50, 5414, 33], ['Ed Curtis', 61, 4576, 30], ['Rick Goodwin', 63, 4948, 33],
  ['Paul Presswood', 38, 5850, 33], ['Marty Tate', 50, 6409, 39], ['Leon Farmer', 20, 7106, 36],
  ['Jon Boxwell', 33, 7137, 39], ['Terry Cranfield', 35, 7089, 39], ['Tony Bullington', 14, 4301, 21],
  ['Wesley Hicks', 30, 6143, 33], ['Toby Crisp', 11, 8084, 39], ['Wendell Defriece', 8, 8889, 42],
  ['Robbie Defriece', 12, 8672, 42], ['Keith White', 0, 8715, 39], ['Jason Thompson', 52, 6813, 42],
  ['Ben Deloach', 6, 8951, 42], ['Jason Seda-Haas', 10, 8112, 39], ['Darius Thompson', 0, 9272, 42],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 61, 5496, 36], ['Dale Dutcher', 44, 5673, 33],
  ['Daryl Blair', 48, 6980, 42], ['Spencer Foutz', 0, 7470, 33], ['Cam Miller', 16, 8506, 42],
  ['Worm Davis', 9, 8183, 39], ['Alex Davis', 0, 9755, 42], ['Benson Colburn', 3, 1950, 9],
  ['Davis Segui', 26, 6890, 36], ['Jim Sedgwick', 52, 6326, 39], ['James Gruver', 35, 5446, 30],
  ['James Duffee', 25, 4626, 24], ['Steve Smith', 18, 7190, 36], ['Nick Grabe', 51, 5900, 36],
  ['Mike Davis', 67, 6127, 42], ['Starr Jensen', 53, 6285, 39], ['Rodney Benefield', 45, 7124, 42],
  ['Tim Charleson', 29, 7870, 42], ['Darrell Smith', 29, 7891, 42], ['Bobby Bryant', 33, 7726, 42],
  ['Jeremy Malek', 15, 7924, 39], ['Kamus Thompson', 11, 8098, 39], ['John Jenner', 18, 7833, 39],
  ['Derek Banther', 9, 8831, 42], ['Josh Bomboy', 9, 8789, 42], ['Josh Malek', 36, 5944, 33],
  ['Jimmy Malek', 11, 8075, 39], ['John Smeltzer', 27, 7425, 39], ['Randy Dockery', 34, 6553, 36],
  ['Cody LaCroix', 3, 8428, 39], ['Jayson Scoggins', 3, 7143, 33], ['Shayne Terry', 7, 8932, 42],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 8707, 39],
  ['Lynn Collins', 4, 9032, 42], ['Chris Neal', 0, 6472, 29], ['Steven Adler', 0, 8481, 37],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 44, 7182, 42], ['Mitchell Mayo', 5, 8367, 39],
  ['Duane Mayo', 45, 7114, 42], ['Mark Youngblood', 11, 8083, 39], ['Hunter Moffitt', 3, 6503, 30],
  ['Chris Daughtry', 4, 6455, 30], ['Cameron Compton', 0, 9198, 42], ['Briton Helton', 0, 5429, 24],
  ['John Brooks', 9, 627, 3], ['John Linan', 63, 6315, 42], ['Stan Stinnett', 50, 6905, 42],
  ['Matt Linan', 29, 5615, 30], ['Stonewall Stinnett', 21, 8271, 42], ['Hamilton Hickman', 48, 5009, 30],
  ['Ken Ellis', 52, 6842, 42], ['Richard Simpson', 36, 7001, 39], ['Joey Zinn', 35, 7064, 39],
  ['Avery Rhoden', 0, 2043, 9], ['Butch Finkbeiner', 76, 5681, 42], ['Treifor Grant', 69, 5609, 39],
  ['Paul Queen', 71, 5944, 42], ['Jerry Lance', 54, 4327, 27], ['Bill Rogers', 48, 2491, 15],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 15, 7923, 39], ['Chuck Broesche', 52, 6824, 42],
  ['Mark Thompson', 14, 7353, 36], ['Jared King', 3, 8462, 39], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 51, 5879, 36], ['Thomas Woody', 54, 6208, 39], ['Tim Berthianne', 33, 6617, 36],
  ['Joe Morgan', 15, 7312, 36], ['Keith Jackson', 15, 3669, 18], ['Coty Rymer', 0, 8742, 39],
  ['Sam Hunter', 29, 7895, 42], ['Todd Deluca', 37, 6423, 36], ['Matt Clark', 52, 5836, 36],
  ['Porky Davis', 9, 6901, 33], ['Bryant Johns', 35, 7061, 39], ['Dave Terhune', 27, 5131, 27],
  ['Lenny Kersten', 18, 7829, 39], ['John Hancock', 0, 6310, 27], ['Al Vietor', 46, 5568, 33],
  ['Matt Rayfield', 74, 5788, 42], ['Jimmy Campbell', 45, 6144, 36], ['Tyler Green', 53, 6307, 39],
  ['Aaron White', 9, 7557, 36], ['Michael Shipley', 0, 8777, 39], ['Jason Day', 0, 9519, 42],
  ['Oliver Lawson', 0, 8094, 36], ['James Campbell', 13, 617, 3],
];
const offR14 = ROSTER14.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 14: all ' + ROSTER14.length + ' rostered bowlers\' pins, games and week-15 handicaps match the sheet',
      !offR14.length, offR14.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

// And against the week-15 sheet (pages 2-4: every rostered bowler; the substitutes page was not sent).
live = upTo(15);
const ROSTER15 = [
  ['Ken Grizzard', 51, 5899, 36], ['Ed Curtis', 61, 4576, 30], ['Rick Goodwin', 63, 5408, 36],
  ['Paul Presswood', 36, 6467, 36], ['Marty Tate', 50, 6905, 42], ['Leon Farmer', 21, 7670, 39],
  ['Jon Boxwell', 35, 7643, 42], ['Terry Cranfield', 34, 7651, 42], ['Tony Bullington', 14, 4301, 21],
  ['Wesley Hicks', 30, 6726, 36], ['Toby Crisp', 10, 8740, 42], ['Wendell Defriece', 7, 9580, 45],
  ['Robbie Defriece', 11, 9326, 45], ['Keith White', 0, 9465, 42], ['Jason Thompson', 54, 7226, 45],
  ['Ben Deloach', 6, 9587, 45], ['Jason Seda-Haas', 11, 8728, 42], ['Darius Thompson', 0, 9942, 45],
  ['Michael Eisel', 24, 1171, 6], ['Aaron Jones', 61, 5937, 39], ['Dale Dutcher', 44, 5673, 33],
  ['Daryl Blair', 49, 7427, 45], ['Spencer Foutz', 0, 8241, 36], ['Cam Miller', 14, 9188, 45],
  ['Worm Davis', 9, 8183, 39], ['Alex Davis', 0, 10461, 45], ['Benson Colburn', 3, 1950, 9],
  ['Davis Segui', 26, 7452, 39], ['Jim Sedgwick', 53, 6765, 42], ['James Gruver', 35, 5446, 30],
  ['James Duffee', 25, 4626, 24], ['Steve Smith', 18, 7190, 36], ['Nick Grabe', 53, 6316, 39],
  ['Mike Davis', 67, 6563, 45], ['Starr Jensen', 53, 6780, 42], ['Rodney Benefield', 45, 7616, 45],
  ['Tim Charleson', 27, 8557, 45], ['Darrell Smith', 29, 8426, 45], ['Bobby Bryant', 33, 7726, 42],
  ['Jeremy Malek', 15, 8553, 42], ['Kamus Thompson', 10, 8747, 42], ['John Jenner', 16, 8501, 42],
  ['Derek Banther', 7, 9555, 45], ['Josh Bomboy', 9, 9425, 45], ['Josh Malek', 36, 5944, 33],
  ['Jimmy Malek', 11, 8734, 42], ['John Smeltzer', 27, 7977, 42], ['Randy Dockery', 34, 6553, 36],
  ['Cody LaCroix', 2, 9115, 42], ['Jayson Scoggins', 4, 7746, 36], ['Shayne Terry', 9, 9454, 45],
  ['Scott Shafer', 11, 621, 3], ['Josh Rodda', 43, 516, 3], ['Chad Green', 0, 9393, 42],
  ['Lynn Collins', 4, 9684, 45], ['Chris Neal', 0, 6472, 29], ['Steven Adler', 0, 9154, 40],
  ['Zach Price', 10, 624, 3], ['Yogi Cabrera', 45, 7650, 45], ['Mitchell Mayo', 5, 8367, 39],
  ['Duane Mayo', 45, 7608, 45], ['Mark Youngblood', 11, 8727, 42], ['Hunter Moffitt', 3, 6503, 30],
  ['Chris Daughtry', 4, 6455, 30], ['Cameron Compton', 0, 9198, 42], ['Briton Helton', 0, 5429, 24],
  ['John Brooks', 9, 627, 3], ['John Linan', 63, 6756, 45], ['Stan Stinnett', 51, 7367, 45],
  ['Matt Linan', 29, 5615, 30], ['Stonewall Stinnett', 20, 8895, 45], ['Hamilton Hickman', 48, 5009, 30],
  ['Ken Ellis', 51, 7345, 45], ['Richard Simpson', 37, 7493, 42], ['Joey Zinn', 35, 7064, 39],
  ['Avery Rhoden', 0, 2043, 9], ['Butch Finkbeiner', 76, 6105, 45], ['Treifor Grant', 69, 5609, 39],
  ['Paul Queen', 72, 6341, 45], ['Jerry Lance', 52, 4874, 30], ['Bill Rogers', 48, 3000, 18],
  ['Shane Armstrong', 51, 489, 3], ['Tanner Collins', 15, 8540, 42], ['Chuck Broesche', 51, 7348, 45],
  ['Mark Thompson', 11, 8086, 39], ['Jared King', 2, 9143, 42], ['Jacob Brown', 11, 729, 3],
  ['Jesse Cabrera', 52, 6346, 39], ['Thomas Woody', 55, 6657, 42], ['Tim Berthianne', 32, 7184, 39],
  ['Joe Morgan', 15, 7312, 36], ['Keith Jackson', 16, 4246, 21], ['Coty Rymer', 0, 9434, 42],
  ['Sam Hunter', 29, 7895, 42], ['Todd Deluca', 36, 6991, 39], ['Matt Clark', 54, 6250, 39],
  ['Porky Davis', 11, 7483, 36], ['Bryant Johns', 33, 7692, 42], ['Dave Terhune', 26, 5743, 30],
  ['Lenny Kersten', 18, 7829, 39], ['John Hancock', 0, 6984, 30], ['Al Vietor', 46, 6077, 36],
  ['Matt Rayfield', 73, 6238, 45], ['Jimmy Campbell', 44, 6671, 39], ['Tyler Green', 53, 6307, 39],
  ['Aaron White', 9, 7557, 36], ['Michael Shipley', 0, 9438, 42], ['Jason Day', 0, 10214, 45],
  ['Oliver Lawson', 0, 8751, 39], ['James Campbell', 13, 617, 3],
];
const offR15 = ROSTER15.filter(([n, h, pins, g]) => {
  const p = who(n);
  return !p || p.handicap !== h || p.pins !== pins || p.games !== g;
});
check('real league, week 15: all ' + ROSTER15.length + ' rostered bowlers\' pins, games and week-16 handicaps match the sheet',
      !offR15.length, offR15.map(([n, h, pins, g]) => n + ' ' + (who(n) ? [who(n).handicap, who(n).pins, who(n).games] : 'missing') + ' v ' + [h, pins, g]).join('; '));

console.log(ok.map(s => '  ok  ' + s).join('\n'));
console.log(fails.length ? '\nFAILED:\n' + fails.map(s => '  x  ' + s).join('\n')
                         : '\nall handicap assertions passed');
process.exit(fails.length ? 1 : 0);
