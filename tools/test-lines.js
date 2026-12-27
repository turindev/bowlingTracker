/* How individual lines count, checked against the real week-2 data where the
   sheet proved the answer, and against a small fixture for the rules. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'stats.js'), 'utf8'), ctx);
const { build } = ctx.window.LeagueStats;

const fails = [], ok = [];
const check = (l, c, d) => (c ? ok : fails).push(l + (c ? '' : '  →  ' + d));

// --- the rules, on a fixture ----------------------------------------------
const fx = {
  league: { name: 'T', weeksInSeason: 32 },
  scoring: { gamesPerWeek: 3, useHandicap: true, handicapBasis: 220, handicapPercent: 90,
             pointsPerGame: 1, pointsForSeries: 1 },
  teams: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
  players: [
    { id: 'p1', name: 'Blind Bob', teamId: 'a', entryAverage: 200 },   // hdcp 18
    { id: 'p2', name: 'Lent Lou', teamId: 'a', entryAverage: 180 },    // hdcp 36
    { id: 'p3', name: 'Sub Sam', teamId: null, substitute: true, entryAverage: 160 }, // hdcp 54
    { id: 'p4', name: 'Home Hal', teamId: 'b', entryAverage: 220 },    // hdcp 0
  ],
  weeks: [{
    number: 1, date: '2026-09-08',
    scores: [
      { playerId: 'p1', games: [190, 190, 190], blind: true },
      { playerId: 'p2', teamId: 'b', games: [200, 200, 200] },
      { playerId: 'p3', teamId: 'a', games: [150, 150, 150] },
      { playerId: 'p4', games: [210, 210, 210] },
    ],
    matches: [{ homeTeamId: 'a', awayTeamId: 'b', lanes: '1-2' }],
  }],
};
let m = build(fx);
const P = id => m.players.find(p => p.id === id);
const T = id => m.teams.find(t => t.id === id);

// The league software counts a blind in the bowler's average (week 3 sheet:
// Lawson 2019 over 9 games, his week-2 blind included), so the site does too.
check('a blind counts toward the bowler\'s games, as the league counts it', P('p1').games === 3, P('p1').games);
check('and toward their average', P('p1').average === 190, P('p1').average);
check('but it is never one of their highs', P('p1').highGame == null && P('p1').highSeries == null,
      P('p1').highGame + '/' + P('p1').highSeries);
check('nor a night they bowled', P('p1').weeks.length === 0 && P('p1').blinds.length === 1, '');
check('but it counts for the team: A scratch includes 570', T('a').pins === 570 + 450, T('a').pins);
check('with the bowler\'s handicap: A hdcp is 18 + 54 per game',
      T('a').weeks[0].handicap === 18 + 54, T('a').weeks[0].handicap);
check('and it is marked absent on the team\'s night',
      T('a').weeks[0].lines.find(l => l.playerId === 'p1').role === 'absentee', '');

check('a lent bowler counts for the team they bowled for',
      T('b').pins === 600 + 630, T('b').pins);
check('not for their own roster', T('a').weeks[0].lines.every(l => l.playerId !== 'p2'), '');
check('their games still count toward their own average', P('p2').average === 200, P('p2').average);
check('their week records who they bowled for', P('p2').weeks[0].teamId === 'b', P('p2').weeks[0].teamId);
check('and they are marked sub on that team\'s night',
      T('b').weeks[0].lines.find(l => l.playerId === 'p2').role === 'substitute', '');

check('a teamless substitute is on no roster', m.teams.every(t => !t.players.includes(P('p3'))), '');
check('and is labelled a substitute', P('p3').teamName === 'Substitute', P('p3').teamName);
check('their line counts for the team it names',
      T('a').weeks[0].lines.some(l => l.playerId === 'p3'), '');

// Points from the sheet override the scores, and carry their note.
const fx2 = JSON.parse(JSON.stringify(fx));
fx2.weeks[0].matches[0] = Object.assign(fx2.weeks[0].matches[0],
  { homePoints: 0, awayPoints: 4, note: 'forfeit' });
m = build(fx2);
check('sheet points override the scores',
      T('a').points === 0 && T('b').points === 4, T('a').points + '/' + T('b').points);
check('the note travels with both sides',
      T('a').weeks[0].note === 'forfeit' && T('b').weeks[0].note === 'forfeit', '');

// --- the real week 2, where the printed totals proved the lineups ----------
const rctx = { window: {} };
vm.createContext(rctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'league.js'), 'utf8'), rctx);
// The season as it stood after a given week, so older assertions keep
// describing the sheet they were written from as new weeks are added.
const raw = rctx.window.LEAGUE_DATA;
// Corrections the league made on a later sheet are left out too: a pin adjustment
// "afterWeek" n first shows on the sheet for week n + 1, and a book change "afterWeek"
// n re-figures week n + 1, which the following sheet prints.
const asOf = (data, n) => Object.assign({}, data, {
  weeks: data.weeks.filter(w => w.number <= n),
  players: data.players.map(p => {
    if (!p.pinAdjustments && !p.bookChanges) return p;
    const q = Object.assign({}, p);
    if (p.pinAdjustments) q.pinAdjustments = p.pinAdjustments.filter(a => a.afterWeek < n);
    if (p.bookChanges) q.bookChanges = p.bookChanges.filter(b => b.afterWeek < n - 1);
    return q;
  }),
});
const at = n => build(asOf(raw, n));
let live = at(4);
const team = n => live.teams.find(t => t.id === 't' + n);
const night = (n, wk) => team(n).weeks.find(w => w.number === wk);
const games = (n, wk) => night(n, wk).hdcpGameTotals.join(',');

// These are the printed "HDCP -1- -2- -3-" figures for week 2.
check('9 Pin City with Spicer subbing = 869,823,815', games(5, 2) === '869,823,815', games(5, 2));
check('Bowling Buddies with Hancock = 840,931,891', games(22, 2) === '840,931,891', games(22, 2));
check('Team 21 without Hancock = 849,915,841', games(21, 2) === '849,915,841', games(21, 2));
check('Team 24 with Lawson\'s blind = 911,958,927', games(24, 2) === '911,958,927', games(24, 2));
check('Team 10 with Thompson\'s blind = 850,866,838', games(10, 2) === '850,866,838', games(10, 2));
check('Nutz with the vacancy = 906,895,829', games(15, 2) === '906,895,829', games(15, 2));

const lawson = live.players.find(p => p.name === 'Oliver Lawson');
// From week 4 the sheet leaves Lawson's week-2 blind out: 2044 over 9.
check('Lawson\'s 2044 over 9 leaves out his week-2 blind, as printed', lawson.games === 9 && lawson.pins === 2044,
      lawson.games + ' games, ' + lawson.pins);
const white = live.players.find(p => p.name === 'Aaron White');
check('Aaron White\'s 1964 over 9 includes his week-1 blind, as printed', white.games === 9 && white.pins === 1964,
      white.games + ' games, ' + white.pins);
check('and his 289 is his high game, the blind never is', white.highGame === 289, white.highGame);

// Week 3 put Ken Grizzard back on 160 and Leon Farmer on 195; the printed
// standings show week 1 rescored with them, back to 4-0.
check('Week 1 rescored with the week-3 books: Strike Scratch Fever 4 - Warriors 0',
      night(1, 1).points === 4 && night(2, 1).points === 0,
      night(1, 1).points + '-' + night(2, 1).points);

// --- week 3: the printed standings are cumulative, so they prove weeks 1-3 --
check('We Got This with Bryant\'s blind = 890,858,900', games(9, 3) === '890,858,900', games(9, 3));
check('Hookers and Bowl with Terry\'s blind = 836,867,878', games(12, 3) === '836,867,878', games(12, 3));
check('Bowling Buddies with Spicer subbing = 920,892,914', games(22, 3) === '920,892,914', games(22, 3));
check('Team 21 = 853,1102,1006', games(21, 3) === '853,1102,1006', games(21, 3));
check('Week 2 on Gruver\'s 189 book: House Hacks 3 - NBO 1',
      night(6, 2).points === 3 && night(7, 2).points === 1, night(6, 2).points + '-' + night(7, 2).points);
check('Week 1 with Toby Crisp\'s corrected 204: Old School 1 - Team 4 3',
      night(3, 1).points === 1 && night(4, 1).points === 3, night(3, 1).points + '-' + night(4, 1).points);
check('Week 1 with the vacancy for Jesse\'s Gym: Big Orange Bowling 4 - 0',
      night(19, 1).points === 4 && night(20, 1).points === 0, night(19, 1).points + '-' + night(20, 1).points);
// Points won after week 3, as printed.
const WON3 = {1: 5, 2: 4, 3: 7, 4: 7, 5: 2, 6: 11, 7: 7, 8: 5, 9: 3, 10: 5, 11: 6, 12: 8.5,
  13: 5, 14: 7, 15: 6.5, 16: 7, 17: 5.5, 18: 3, 19: 9, 20: 0.5, 21: 7, 22: 9, 23: 7, 24: 7};
const through = (n, wk) => team(n).weeks.filter(w => w.number <= wk)
  .reduce((t, w) => t + (w.points || 0), 0);
const offPts = Object.keys(WON3).filter(n => through(n, 3) !== WON3[n]);
check('every team\'s points after week 3 match the sheet', !offPts.length,
      offPts.map(n => n + ': ' + through(n, 3) + ' v ' + WON3[n]).join(', '));

// --- week 4: points, scratch and pins + hdcp after week 4, as printed --------
const STAND4 = {6:[12,10621,11065],22:[12,9869,10712],12:[11.5,9622,10690],16:[11,8416,10672],
  24:[10.5,10708,10816],21:[10,9495,10989],19:[10,9285,10869],3:[10,10254,10686],4:[10,9627,10611],
  11:[10,9232,10345],15:[9.5,9463,10447],7:[9,8638,10591],1:[8,7921,10420],23:[8,7269,10029],
  14:[7,8999,10427],13:[6,10356,10620],10:[6,9755,10571],17:[6,8510,10463],18:[6,7011,10269],
  8:[6,7854,10242],2:[6,8876,10169],9:[3,8641,10357],5:[3,8153,10148],20:[1.5,8226,10098]};
const off4 = Object.keys(STAND4).filter(n => {
  const t = team(n), s = STAND4[n];
  return through(n, 4) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 4 match the sheet', !off4.length,
      off4.map(n => n + ': ' + [through(n, 4), team(n).pins, team(n).hdcpPins] + ' v ' + STAND4[n]).join('; '));
check('Old School with Spicer subbing = 906,1009,1003', games(3, 4) === '906,1009,1003', games(3, 4));
check('NBO with two blinds = 837,909,892', games(7, 4) === '837,909,892', games(7, 4));
check('9 Pin City with Eisel\'s blind = 804,875,783', games(5, 4) === '804,875,783', games(5, 4));
check('Ruthless with Martin subbing = 937,857,821', games(17, 4) === '937,857,821', games(17, 4));
const seda = live.players.find(p => p.name === 'Jason Seda-Haas');
check('a blind the league leaves out of the average stays out: Seda-Haas 1661 over 9',
      seda.pins === 1661 && seda.games === 9, seda.pins + '/' + seda.games);
const woody = live.players.find(p => p.name === 'Thomas Woody');
check('a pin adjustment counts: Woody 1892 over 12', woody.pins === 1892 && woody.games === 12,
      woody.pins + '/' + woody.games);

// --- week 5: the same checks against the week-5 sheet ----------------------
live = at(5);
const STAND5 = {6:[15,13314,13830],12:[14.5,12129,13407],4:[14,12210,13449],16:[14,10587,13323],
  3:[13,12843,13380],11:[13,11563,12997],19:[12,11306,13349],22:[12,12376,13333],
  24:[11.5,13405,13513],21:[11,11739,13605],7:[11,10747,13099],1:[11,9932,13076],
  10:[10,12253,13294],15:[9.5,11953,13072],18:[9,8857,12892],2:[9,11219,12818],
  23:[9,9178,12679],14:[8,11213,12998],13:[7,12798,13125],17:[7,10613,13004],
  8:[7,9870,12864],5:[6,10244,12803],9:[4,10953,13104],20:[2.5,10417,12742]};
const off5 = Object.keys(STAND5).filter(n => {
  const t = team(n), s = STAND5[n];
  return through(n, 5) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 5 match the sheet', !off5.length,
      off5.map(n => n + ': ' + [through(n, 5), team(n).pins, team(n).hdcpPins] + ' v ' + STAND5[n]).join('; '));
check('Warriors bowling four, no blind = 819,945,885', games(2, 5) === '819,945,885', games(2, 5));
check('We The People with Chad Clark subbing = 859,903,890', games(11, 5) === '859,903,890', games(11, 5));
check('Bowling Buddies with Kimble and Spicer = 845,889,887', games(22, 5) === '845,889,887', games(22, 5));
check('Nutz with Phan subbing = 825,933,867', games(15, 5) === '825,933,867', games(15, 5));
check('Ruthless with Martin subbing = 945,802,794', games(17, 5) === '945,802,794', games(17, 5));
check('Big Orange with Speer back on the roster = 813,835,832', games(19, 5) === '813,835,832', games(19, 5));
check('Bowlers Anonymous = 855,904,863', games(8, 5) === '855,904,863', games(8, 5));
const eisel = live.players.find(p => p.name === 'Michael Eisel');
check('Eisel\'s week-4 blind is the one in his average: 1171 over 6',
      eisel.pins === 1171 && eisel.games === 6, eisel.pins + '/' + eisel.games);
const speer = live.players.find(p => p.name === 'Don Speer');
check('Speer\'s two sheet records are one player: 921 over 6, on Big Orange',
      speer.pins === 921 && speer.games === 6 && speer.teamId === 't19', speer.pins + '/' + speer.games);
const lawson5 = live.players.find(p => p.name === 'Oliver Lawson');
check('Lawson 2723 over 12 with no blinds in it', lawson5.pins === 2723 && lawson5.games === 12,
      lawson5.pins + '/' + lawson5.games);

// --- week 6: the same checks against the week-6 sheet ----------------------
live = at(6);
const STAND6 = {12:[17.5,14607,16104],4:[17,14639,16103],6:[16,15707,16298],16:[16,12834,16035],
  19:[16,13451,15935],10:[14,14865,16095],22:[14,14759,15959],11:[14,13929,15645],
  24:[13.5,16098,16206],3:[13,15263,15893],15:[12.5,14638,15844],7:[12,12951,15684],
  1:[12,11725,15502],23:[12,11124,15348],21:[11,13836,16023],13:[10,15359,15773],
  14:[10,13540,15682],5:[10,12449,15599],17:[10,12760,15517],2:[10,13449,15432],
  18:[9,10516,15319],8:[8,11941,15532],9:[7,13212,15765],20:[3.5,12586,15364]};
const off6 = Object.keys(STAND6).filter(n => {
  const t = team(n), s = STAND6[n];
  return through(n, 6) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 6 match the sheet', !off6.length,
      off6.map(n => n + ': ' + [through(n, 6), team(n).pins, team(n).hdcpPins] + ' v ' + STAND6[n]).join('; '));
const REV6 = {10:'1006,930,865',18:'816,815,796',20:'876,805,941',12:'858,896,943',22:'905,875,846',14:'856,870,958',
  16:'957,900,855',24:'821,923,949',17:'801,899,813',1:'776,785,865',19:'830,917,839',3:'819,864,830',
  5:'1013,911,872',21:'890,768,760',23:'875,815,979',7:'862,846,877',2:'884,842,888',9:'833,931,897',
  4:'952,839,863',11:'933,901,814',6:'873,795,800',13:'982,883,783',8:'868,900,900',15:'972,857,943'};
const offGames = Object.keys(REV6).filter(n => games(n, 6) !== REV6[n]);
check('every team\'s three handicap game totals in week 6 match the sheet', !offGames.length,
      offGames.map(n => n + ': ' + games(n, 6) + ' v ' + REV6[n]).join('; '));
check('9 Pin City with Dansby subbing, Eisel and Monroe out = 1013,911,872', games(5, 6) === '1013,911,872', games(5, 6));
check('Bowling Buddies with Hancock and Terhune subbing = 905,875,846', games(22, 6) === '905,875,846', games(22, 6));
check('Neal\'s a212 blind is the one in his team total but not in his average: 2674 over 12',
      (n => n.pins === 2674 && n.games === 12)(live.players.find(p => p.name === 'Chris Neal')), '');
const hicks = live.players.find(p => p.name === 'Wesley Hicks');
check('Hicks\' i173 counts on the night (series 520) but not in his average: 1915 over 11, still on book 36',
      hicks.pins === 1915 && hicks.games === 11 && hicks.handicap === 36 && hicks.weeks.find(w => w.number === 6).series === 520,
      hicks.pins + '/' + hicks.games + ' h' + hicks.handicap);
const dansby = live.players.find(p => p.name === 'Don Dansby');
check('Dansby, with no book, goes from 38 to 37 on his 178 average: 1070 over 6',
      dansby.pins === 1070 && dansby.games === 6 && dansby.handicap === 37 && dansby.handicapByWeek[6] === 38,
      dansby.pins + '/' + dansby.games + ' h' + dansby.handicap + ' wk6 h' + dansby.handicapByWeek[6]);
const speer6 = live.players.find(p => p.name === 'Don Speer');
check('Speer\'s 463 makes his two records one player: 1384 over 9', speer6.pins === 1384 && speer6.games === 9, speer6.pins + '/' + speer6.games);
check('Ben Deloach bowled 300', live.players.find(p => p.name === 'Ben Deloach').highGame === 300, '');

// --- week 7: the same checks against the week-7 sheet ----------------------
live = at(7);
const STAND7 = {12:[19.5,17007,18687],4:[18,17046,18735],16:[18,15016,18670],6:[17.5,18216,18891],19:[17,15707,18509],11:[17,16323,18315],24:[16.5,18750,18873],3:[16,17769,18513],
  10:[15,17305,18700],22:[15,17166,18525],15:[15,17210,18494],23:[15,13040,17972],21:[14,16137,18675],14:[14,15867,18357],13:[13,18172,18685],7:[13,15079,18202],
  5:[13,14617,18199],1:[13,13609,17971],8:[11,13998,18126],17:[11,14815,18058],2:[11,15604,17977],18:[11,12265,17860],9:[8,15196,18142],20:[4.5,14734,17929]};
const off7 = Object.keys(STAND7).filter(n => {
  const t = team(n), s = STAND7[n];
  return through(n, 7) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 7 match the sheet', !off7.length,
      off7.map(n => n + ': ' + [through(n, 7), team(n).pins, team(n).hdcpPins] + ' v ' + STAND7[n]).join('; '));
// [game 1, game 2, game 3, series, points], as in "Review of Last Week's Bowling"
const REV7 = { 22:[895,872,880,2647,2], 16:[901,834,900,2635,2], 10:[876,849,880,2605,1], 24:[955,800,912,2667,3], 12:[956,864,763,2583,2], 18:[865,892,784,2541,2],
  20:[861,830,874,2565,1], 14:[829,929,917,2675,3], 7:[889,802,827,2518,1], 21:[834,899,919,2652,3], 1:[809,861,799,2469,1], 23:[857,841,926,2624,3],
  17:[825,850,866,2541,1], 3:[830,848,942,2620,3], 5:[842,884,874,2600,3], 19:[832,850,892,2574,1], 15:[855,887,908,2650,2.5], 6:[858,887,848,2593,1.5],
  9:[819,738,820,2377,1], 8:[798,895,901,2594,3], 11:[915,829,926,2670,3], 2:[852,833,860,2545,1], 13:[986,984,942,2912,3], 4:[699,1006,927,2632,1] };
const offRev7 = Object.keys(REV7).filter(n => {
  const w = night(n, 7);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV7[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 7 match the sheet', !offRev7.length,
      offRev7.map(n => n + ': ' + night(n, 7).hdcpGameTotals.concat([night(n, 7).hdcpSeries, night(n, 7).points]) + ' v ' + REV7[n]).join('; '));
// each bowler's printed "HDCP total" for the night
const HT7 = { 'Ken Grizzard':672,'Marty Tate':570,'Rick Goodwin':660,'Paul Presswood':567,'Leon Farmer':621,'Jon Boxwell':664,'Terry Cranfield':590,'Wesley Hicks':670,'Toby Crisp':657,'Wendell Defriece':658,'Robbie Defriece':592,'Keith White':713,
 'Jason Thompson':635,'Ben Deloach':698,'Jason Seda-Haas':765,'Darius Thompson':534,'Dale Dutcher':584,'Daryl Blair':632,'John Brogdon':651,'Don Dansby':733,'Spencer Foutz':694,'Cam Miller':544,'Worm Davis':628,'Alex Davis':727,
 'Davis Segui':645,'Jim Sedgwick':677,'James Gruver':575,'James Duffee':621,'Nick Grabe':660,'Mike Davis':687,'Starr Jensen':667,'Rodney Benefield':578,'Tim Charleson':567,'Darrell Smith':547,'Bobby Bryant':685,
 'Jeremy Malek':584,'Kamus Thompson':688,'John Jenner':666,'Derek Banther':667,'Josh Bomboy':700,'Josh Malek':514,'Jimmy Malek':716,'John Smeltzer':740,'Randy Dockery':582,'Cody LaCroix':643,'Jayson Scoggins':698,'Shayne Terry':660,
 'Chad Green':653,'Lynn Collins':825,'Chris Neal':491,'Steven Adler':278,'Grant Benton':665,'Yogi Cabrera':680,'Mitchell Mayo':700,'Duane Mayo':681,'Mark Youngblood':614,'Hunter Moffitt':635,'Chris Daughtry':612,'Cameron Compton':771,'Briton Helton':632,
 'John Linan':674,'Stan Stinnett':668,'Matt Linan':621,'Stonewall Stinnett':672,'Hamilton Hickman':559,'Ken Ellis':716,'Richard Simpson':667,'Joey Zinn':599,'Butch Finkbeiner':667,'Treifor Grant':619,'Paul Queen':583,'Jerry Lance':672,
 'Tanner Collins':733,'Chuck Broesche':614,'Mark Thompson':694,'Jared King':533,'Jesse Cabrera':649,'Thomas Woody':675,'Joe Morgan':586,'Keith Jackson':655,'Coty Rymer':672,'Sam Hunter':710,'Todd Deluca':648,'Matt Clark':622,
 'Porky Davis':640,'Bryant Johns':630,'Dave Terhune':653,'Lenny Kersten':724,'Al Vietor':689,'Matt Rayfield':687,'Jimmy Campbell':660,'Tyler Green':588,'Aaron White':583,'Michael Shipley':706,'Jason Day':664,'Oliver Lawson':714 };
const offHt7 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 7).forEach(w => w.lines.forEach(l => {
  if (HT7[l.name] != null && l.hdcpSeries !== HT7[l.name]) offHt7.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT7[l.name]);
})));
check('all ' + Object.keys(HT7).length + ' printed bowler handicap totals for week 7 match', !offHt7.length, offHt7.join('; '));
const hicks7 = live.players.find(p => p.name === 'Wesley Hicks');
check('Hicks\' i173 is back in his average on the week-7 sheet (handicap 41 into week 7, 2635 over 15 after it) without counting twice for the team',
      hicks7.handicapByWeek[7] === 41 && hicks7.pins === 2635 && hicks7.games === 15 && hicks7.handicap === 40 && team(2).pins === 15604,
      hicks7.handicapByWeek[7] + ' ' + hicks7.pins + '/' + hicks7.games + ' h' + hicks7.handicap + ' team ' + team(2).pins);
const terhune7 = live.players.find(p => p.name === 'Dave Terhune');
check('Terhune\'s book of 198 re-figures his week-6 night: handicap 27 lower that night, 19 now',
      terhune7.handicap === 19 && terhune7.handicapByWeek[6] === 19 && terhune7.handicapByWeek[7] === 19,
      terhune7.handicap + ' ' + JSON.stringify(terhune7.handicapByWeek));
check('Neal and Adler each bowled only some of the three games, with the handicap per game: Armenian Noodle Dippers 986,984,942',
      games(13, 7) === '986,984,942', games(13, 7));

// --- week 8: the same checks against the week-8 sheet ----------------------
live = at(8);
const STAND8 = {12:[21.5,19652,21488],24:[20.5,21453,21603],11:[20,18727,20965],6:[19.5,20761,21538],19:[19,18252,21372],4:[19,19390,21289],
  23:[19,15002,20534],16:[18,17027,21122],15:[18,19734,21057],22:[17,19614,21168],3:[17,20265,21132],21:[16,18601,21484],
  10:[16,19670,21230],14:[16,18255,21078],13:[15,20737,21325],5:[15,16643,20765],2:[15,17993,20735],7:[14,17197,20722],
  17:[14,16866,20607],1:[14,15423,20391],9:[11,17393,20762],8:[11,16009,20713],18:[11,13901,20297],20:[7.5,16870,20488]};
const off8 = Object.keys(STAND8).filter(n => {
  const t = team(n), s = STAND8[n];
  return through(n, 8) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 8 match the sheet', !off8.length,
      off8.map(n => n + ': ' + [through(n, 8), team(n).pins, team(n).hdcpPins] + ' v ' + STAND8[n]).join('; '));
const REV8 = { 9:[823,952,845,2620,3], 1:[846,789,785,2420,1], 11:[876,871,903,2650,3], 3:[875,829,915,2619,1],
  13:[883,846,911,2640,2], 5:[914,864,788,2566,2], 15:[816,876,871,2563,3], 7:[762,911,847,2520,1],
  2:[884,929,945,2758,4], 18:[834,790,813,2437,0], 4:[858,861,835,2554,1], 20:[869,816,874,2559,3],
  6:[909,891,847,2647,2], 22:[937,830,876,2643,2], 8:[858,828,901,2587,0], 24:[901,909,920,2730,4],
  10:[769,930,831,2530,1], 17:[901,805,843,2549,3], 12:[922,977,902,2801,2], 19:[891,952,1020,2863,2],
  14:[923,822,976,2721,2], 21:[915,922,972,2809,2], 16:[856,801,795,2452,0], 23:[866,838,858,2562,4] };
const offRev8 = Object.keys(REV8).filter(n => {
  const w = night(n, 8);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV8[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 8 match the sheet', !offRev8.length,
      offRev8.map(n => n + ': ' + night(n, 8).hdcpGameTotals.concat([night(n, 8).hdcpSeries, night(n, 8).points]) + ' v ' + REV8[n]).join('; '));
// the printed places: ties in points go to pins plus handicap (Bowling Buddies over Old School, Big Orange over Team 4)
const PLACES8 = [12, 24, 11, 6, 19, 4, 23, 16, 15, 22, 3, 21, 10, 14, 13, 5, 2, 7, 17, 1, 9, 8, 18, 20];
const rank8 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
const half8 = live.halves[0].standings.map(r => +r.team.id.slice(1));
check('the team standings place all 24 teams as the week-8 sheet does, in the season and in the first half',
      rank8.join(' ') === PLACES8.join(' ') && half8.join(' ') === PLACES8.join(' '), rank8.join(' ') + ' | ' + half8.join(' '));
const HT8 = { 'Ken Grizzard':611,'Marty Tate':604,'Rick Goodwin':556,'Paul Presswood':649,'Jon Boxwell':715,'Terry Cranfield':659,'Tony Bullington':664,'Wesley Hicks':720,
 'Toby Crisp':655,'Wendell Defriece':591,'Robbie Defriece':682,'Keith White':691,'Jason Thompson':638,'Ben Deloach':643,'Jason Seda-Haas':686,'Darius Thompson':587,
 'Aaron Jones':720,'Dale Dutcher':653,'Daryl Blair':564,'Don Dansby':629,'Spencer Foutz':674,'Cam Miller':599,'Worm Davis':663,'Alex Davis':711,
 'Davis Segui':651,'Jim Sedgwick':605,'James Gruver':643,'James Duffee':621,'Steve Smith':641,'Nick Grabe':588,'Mike Davis':644,'Starr Jensen':714,
 'Rodney Benefield':632,'Tim Charleson':700,'Darrell Smith':601,'Bobby Bryant':687,'Jeremy Malek':694,'Kamus Thompson':670,'John Jenner':594,'Derek Banther':572,
 'Josh Bomboy':726,'Jimmy Malek':674,'John Smeltzer':675,'Chad Clark':575,'Randy Dockery':714,'Cody LaCroix':726,'Shayne Terry':716,'Matthew Spicer':645,
 'Chad Green':733,'Lynn Collins':731,'Chris Neal':651,'Grant Benton':525,'Yogi Cabrera':676,'Mitchell Mayo':746,'Duane Mayo':623,'Mark Youngblood':676,
 'Chris Daughtry':658,'Cameron Compton':657,'Briton Helton':685,'Michael Kimble':563,'John Linan':642,'Stan Stinnett':605,'Matt Linan':641,'Stonewall Stinnett':564,
 'Hamilton Hickman':655,'Ken Ellis':613,'Richard Simpson':664,'Joey Zinn':617,'Shane Armstrong':642,'Tanner Collins':802,'Chuck Broesche':648,'Mark Thompson':669,'Jared King':744,
 'Jesse Cabrera':636,'Thomas Woody':652,'Joe Morgan':599,'Keith Jackson':672,'Coty Rymer':811,'Sam Hunter':621,'Todd Deluca':663,'Matt Clark':714,
 'Bryant Johns':633,'Dave Terhune':603,'Lenny Kersten':651,'John Hancock':756,'Al Vietor':637,'Matt Rayfield':710,'Tyler Green':638,'Bryan Martin':577,
 'Aaron White':699,'Michael Shipley':635,'Jason Day':702,'Oliver Lawson':694 };
const offHt8 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 8).forEach(w => w.lines.forEach(l => {
  if (HT8[l.name] != null && l.hdcpSeries !== HT8[l.name]) offHt8.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT8[l.name]);
})));
check('all ' + Object.keys(HT8).length + ' printed bowler handicap totals for week 8 match', !offHt8.length, offHt8.join('; '));
// the six subs each fit their team's printed game totals to the pin
check('six teams with a sub: 9 Pin City + Dansby, We The People + Chad Clark, Hookers + Spicer, Armenian Noodle + Benton, Nutz + Kimble, Stars & Strikes + Martin',
      games(5, 8) === '914,864,788' && games(11, 8) === '876,871,903' && games(12, 8) === '922,977,902' &&
      games(13, 8) === '883,846,911' && games(15, 8) === '816,876,871' && games(23, 8) === '866,838,858',
      [5, 11, 12, 13, 15, 23].map(n => games(n, 8)).join(' | '));
const armstrong = live.players.find(p => p.name === 'Shane Armstrong');
check('Shane Armstrong\'s first night is on a handicap off the 163 he bowled (51), for Team 18',
      armstrong.handicapByWeek[8] === 51 && armstrong.pins === 489 && armstrong.games === 3 && night(18, 8).lines.some(l => l.name === 'Shane Armstrong'),
      armstrong.handicapByWeek[8] + ' ' + armstrong.pins + '/' + armstrong.games);
const spicer8 = live.players.find(p => p.name === 'Matthew Spicer');
check('Spicer\'s week-8 night confirms week 7: 4613 over 21 less 645 is the 3968 over 18 entered then',
      spicer8.pins === 4613 && spicer8.games === 21 && spicer8.handicap === 0 && at(7).players.find(p => p.name === 'Matthew Spicer').pins === 3968,
      spicer8.pins + '/' + spicer8.games);

// --- week 9: the same checks against the week-9 sheet ----------------------
live = at(9);
const STAND9 = {12:[24.5,22110,24084],6:[23.5,23457,24339],11:[22,21027,23520],16:[21,19098,23652],24:[20.5,24044,24215],19:[20,20525,23924],
  23:[20,16809,23037],10:[19,22266,24000],14:[19,20694,23835],15:[19,22309,23710],4:[19,21570,23673],13:[18,23524,24139],
  22:[18,21956,23750],5:[18,18952,23461],21:[17,20869,23986],3:[17,22638,23634],2:[16.5,20253,23373],1:[16,17441,23015],
  9:[15,19612,23401],7:[15,19400,23333],17:[15,19082,23192],18:[15,15590,22787],8:[14,18186,23460],20:[10,19148,23231]};
const off9 = Object.keys(STAND9).filter(n => {
  const t = team(n), s = STAND9[n];
  return through(n, 9) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 9 match the sheet', !off9.length,
      off9.map(n => n + ': ' + [through(n, 9), team(n).pins, team(n).hdcpPins] + ' v ' + STAND9[n]).join('; '));
const REV9 = { 13:[937,926,951,2814,3], 7:[971,813,827,2611,1], 15:[947,880,826,2653,1], 5:[888,948,860,2696,3],
  9:[850,899,890,2639,4], 3:[762,873,867,2502,0], 11:[791,870,894,2555,2], 1:[882,850,892,2624,2],
  8:[949,855,943,2747,3], 22:[893,880,809,2582,1], 6:[867,949,985,2801,4], 24:[812,889,911,2612,0],
  4:[775,859,750,2384,0], 18:[833,889,768,2490,4], 2:[830,897,911,2638,1.5], 20:[947,885,911,2743,2.5],
  14:[968,905,884,2757,3], 23:[809,807,887,2503,1], 16:[816,805,909,2530,3], 21:[781,823,898,2502,1],
  10:[1009,959,802,2770,3], 19:[901,835,816,2552,1], 12:[906,833,857,2596,3], 17:[836,831,918,2585,1] };
const offRev9 = Object.keys(REV9).filter(n => {
  const w = night(n, 9);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV9[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 9 match the sheet', !offRev9.length,
      offRev9.map(n => n + ': ' + night(n, 9).hdcpGameTotals.concat([night(n, 9).hdcpSeries, night(n, 9).points]) + ' v ' + REV9[n]).join('; '));
const HT9 = { 'Ken Grizzard':682,'Ed Curtis':612,'Marty Tate':687,'Paul Presswood':643,'Leon Farmer':646,'Jon Boxwell':587,'Terry Cranfield':689,'Wesley Hicks':716,
 'Toby Crisp':631,'Wendell Defriece':683,'Robbie Defriece':596,'Keith White':592,'Jason Thompson':654,'Ben Deloach':554,'Jason Seda-Haas':631,'Darius Thompson':545,
 'Dale Dutcher':664,'Daryl Blair':623,'John Brogdon':652,'Bryan Martin':757,'Cam Miller':705,'Worm Davis':732,'Alex Davis':655,'Benson Colburn':709,
 'Davis Segui':539,'Jim Sedgwick':677,'James Gruver':663,'James Duffee':732,'Steve Smith':703,'Nick Grabe':668,'Mike Davis':641,'Starr Jensen':735,
 'Rodney Benefield':733,'Tim Charleson':700,'Darrell Smith':558,'Bobby Bryant':648,'Jeremy Malek':672,'Kamus Thompson':675,'John Jenner':641,'Derek Banther':782,
 'Josh Bomboy':667,'Josh Malek':664,'Jimmy Malek':669,'John Smeltzer':555,'Randy Dockery':632,'Cody LaCroix':652,'Shayne Terry':668,'Matthew Spicer':644,
 'Chad Green':744,'Lynn Collins':710,'Chris Neal':587,'Steven Adler':773,'Yogi Cabrera':721,'Mitchell Mayo':623,'Duane Mayo':673,'Mark Youngblood':740,
 'Hunter Moffitt':741,'Chris Daughtry':616,'Cameron Compton':642,'John Brooks':654,'Ken Ellis':622,'Richard Simpson':605,'Joey Zinn':636,'Avery Rhoden':722,
 'Butch Finkbeiner':690,'Treifor Grant':597,'Paul Queen':634,'Jerry Lance':569,'Tanner Collins':614,'Chuck Broesche':645,'Mark Thompson':618,'Jared King':675,
 'Jesse Cabrera':739,'Thomas Woody':681,'Tim Berthianne':715,'Joe Morgan':608,'Coty Rymer':632,'Sam Hunter':691,'Matt Clark':543,'John Hancock':636,
 'Porky Davis':722,'Bryant Johns':594,'Dave Terhune':631,'Lenny Kersten':635,'Al Vietor':639,'Matt Rayfield':634,'Jimmy Campbell':582,'Tyler Green':648,
 'Aaron White':618,'Michael Shipley':701,'Jason Day':665,'Oliver Lawson':628 };
const offHt9 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 9).forEach(w => w.lines.forEach(l => {
  if (HT9[l.name] != null && l.hdcpSeries !== HT9[l.name]) offHt9.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT9[l.name]);
})));
check('all ' + Object.keys(HT9).length + ' printed bowler handicap totals for week 9 match', !offHt9.length, offHt9.join('; '));
const PLACES9 = [12, 6, 11, 16, 24, 19, 23, 10, 14, 15, 4, 13, 22, 5, 21, 3, 2, 1, 9, 7, 17, 18, 8, 20];
const rank9 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-9 sheet does', rank9.join(' ') === PLACES9.join(' '), rank9.join(' '));
check('the three subs fit their teams\' printed game totals: Brogdon and Martin for 9 Pin City, Spicer for Hookers and Bowl',
      games(5, 9) === '888,948,860' && games(12, 9) === '906,833,857', games(5, 9) + ' | ' + games(12, 9));
check('Hancock is printed under Bowling Buddies but bowled for Team 21, whose totals only fit that way',
      games(21, 9) === '781,823,898' && games(22, 9) === '893,880,809' && night(21, 9).lines.some(l => l.name === 'John Hancock') && !night(22, 9).lines.some(l => l.name === 'John Hancock'),
      games(21, 9) + ' | ' + games(22, 9));
check('three new bowlers: first night on a handicap off the average they bowled (Colburn 0, Brooks 9, Rhoden 0)',
      ['Benson Colburn', 'John Brooks', 'Avery Rhoden'].map(n => live.players.find(p => p.name === n).handicapByWeek[9]).join() === '0,9,0',
      ['Benson Colburn', 'John Brooks', 'Avery Rhoden'].map(n => live.players.find(p => p.name === n).handicapByWeek[9]).join());

// --- week 10: the same checks against the week-10 sheet ---------------------
live = at(10);
const STAND10 = {1:[16,19364,25583],2:[20.5,22596,26088],3:[18,25306,26437],4:[19,23870,26186],5:[18,20963,26015],6:[26.5,26062,27037],7:[16,21585,25917],8:[17,20142,25971],9:[19,21889,26095],10:[23,24789,26679],11:[25,23413,26164],12:[27.5,24760,26899],13:[22,26225,26858],14:[20,22907,26342],15:[22,25117,26578],16:[21,21101,26192],17:[18,21141,25761],18:[16,17323,25330],19:[24,23026,26710],20:[11,21124,25654],21:[17,23032,26440],22:[18,24200,26270],23:[21,18946,25750],24:[24.5,26715,26952]};
const off10 = Object.keys(STAND10).filter(n => {
  const t = team(n), s = STAND10[n];
  return through(n, 10) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 10 match the sheet', !off10.length,
      off10.map(n => n + ': ' + [through(n, 10), team(n).pins, team(n).hdcpPins] + ' v ' + STAND10[n]).join('; '));
const REV10 = {1:[822,836,910,2568,0],2:[847,935,933,2715,4],3:[979,964,860,2803,1],4:[806,803,904,2513,0],5:[809,897,848,2554,0],6:[860,924,914,2698,3],7:[799,892,893,2584,1],8:[836,806,869,2511,3],9:[884,939,871,2694,4],10:[868,904,907,2679,4],11:[845,946,853,2644,3],12:[885,973,957,2815,3],13:[869,900,950,2719,4],14:[821,846,840,2507,1],15:[948,992,928,2868,3],16:[854,790,896,2540,0],17:[850,837,882,2569,3],18:[839,942,762,2543,1],19:[856,996,934,2786,4],20:[822,815,786,2423,1],21:[789,768,897,2454,0],22:[786,872,862,2520,0],23:[894,897,922,2713,1],24:[866,942,929,2737,4]};
const offRev10 = Object.keys(REV10).filter(n => {
  const w = night(n, 10);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV10[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 10 match the sheet', !offRev10.length,
      offRev10.map(n => n + ': ' + night(n, 10).hdcpGameTotals.concat([night(n, 10).hdcpSeries, night(n, 10).points]) + ' v ' + REV10[n]).join('; '));
const HT10 = {'Ken Grizzard':628,'Ed Curtis':587,'Rick Goodwin':657,'Paul Presswood':696,'Marty Tate':623,'Leon Farmer':665,'Jon Boxwell':658,'Terry Cranfield':720,'Wesley Hicks':672,'Toby Crisp':693,'Wendell Defriece':763,'Robbie Defriece':699,'Keith White':648,'Jason Thompson':593,'Ben Deloach':627,'Jason Seda-Haas':634,'Darius Thompson':659,'Aaron Jones':642,'Dale Dutcher':622,'Daryl Blair':606,'Don Dansby':684,'Spencer Foutz':626,'Cam Miller':683,'Worm Davis':724,'Alex Davis':665,'Benson Colburn':659,'Davis Segui':579,'Jim Sedgwick':772,'James Gruver':620,'James Duffee':613,'Steve Smith':605,'Nick Grabe':532,'Mike Davis':651,'Starr Jensen':723,'Rodney Benefield':677,'Tim Charleson':694,'Darrell Smith':611,'Bobby Bryant':712,'Jeremy Malek':687,'Kamus Thompson':692,'John Jenner':632,'Derek Banther':668,'Josh Bomboy':644,'Josh Malek':680,'Jimmy Malek':606,'John Smeltzer':714,'Randy Dockery':622,'Cody LaCroix':738,'Jayson Scoggins':781,'Shayne Terry':674,'Chad Green':614,'Lynn Collins':702,'Chris Neal':728,'Steven Adler':675,'Yogi Cabrera':583,'Duane Mayo':635,'Mark Youngblood':588,'Matthew Spicer':701,'Hunter Moffitt':706,'Cameron Compton':726,'Briton Helton':777,'Stonewall Stinnett':608,'Hamilton Hickman':578,'Ken Ellis':641,'Richard Simpson':716,'Joey Zinn':634,'Avery Rhoden':715,'Butch Finkbeiner':615,'Treifor Grant':629,'Paul Queen':661,'Jerry Lance':638,'Tanner Collins':687,'Chuck Broesche':769,'Mark Thompson':638,'Jared King':692,'Jesse Cabrera':598,'Thomas Woody':649,'Tim Berthianne':534,'Joe Morgan':642,'Coty Rymer':563,'Sam Hunter':684,'Matt Clark':562,'Michael Kimble':645,'Porky Davis':647,'Bryant Johns':583,'Dave Terhune':645,'Lenny Kersten':645,'Matt Rayfield':730,'Jimmy Campbell':685,'Tyler Green':711,'Bryan Martin':587,'Aaron White':605,'Jason Day':761,'James Campbell':656};
const offHt10 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 10).forEach(w => w.lines.forEach(l => {
  if (HT10[l.name] != null && l.hdcpSeries !== HT10[l.name]) offHt10.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT10[l.name]);
})));
check('all ' + Object.keys(HT10).length + ' printed bowler handicap totals for week 10 match', !offHt10.length, offHt10.join('; '));
const PLACES10 = [12, 6, 11, 24, 19, 10, 13, 15, 16, 23, 2, 14, 4, 9, 3, 22, 5, 17, 21, 8, 7, 1, 18, 20];
const rank10 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-10 sheet does', rank10.join(' ') === PLACES10.join(' '), rank10.join(' '));
check('four subs fit their teams\' printed game totals: Dansby for 9 Pin City, Spicer for Too Easy, Kimble for Team 21, Martin for Stars & Strikes',
      games(5, 10) === '809,897,848' && games(14, 10) === '821,846,840' && games(21, 10) === '789,768,897' && games(23, 10) === '894,897,922',
      [5, 14, 21, 23].map(n => games(n, 10)).join(' | '));
check('Tate, Colburn and Rhoden are printed under their own teams but bowled for Balls Out, Nutz and Team 24, whose totals only fit that way',
      games(16, 10) === '854,790,896' && games(15, 10) === '948,992,928' && games(24, 10) === '866,942,929' &&
      night(16, 10).lines.some(l => l.name === 'Marty Tate') && night(15, 10).lines.some(l => l.name === 'Benson Colburn') && night(24, 10).lines.some(l => l.name === 'Avery Rhoden') &&
      !night(1, 10).lines.some(l => l.name === 'Marty Tate') && !night(6, 10).lines.some(l => l.name === 'Benson Colburn') && !night(17, 10).lines.some(l => l.name === 'Avery Rhoden'),
      [16, 15, 24].map(n => games(n, 10)).join(' | '));
const campbell = live.players.find(p => p.name === 'James Campbell');
check('James Campbell\'s first night is on a handicap off the 205 he bowled (13), for Team 24',
      campbell.handicapByWeek[10] === 13 && campbell.pins === 617 && campbell.games === 3 && night(24, 10).lines.some(l => l.name === 'James Campbell'),
      campbell.handicapByWeek[10] + ' ' + campbell.pins + '/' + campbell.games);
const day10 = live.players.find(p => p.name === 'Jason Day');
check('Jason Day\'s 300 in game 2 makes his night 761 and his high game 300',
      night(24, 10).lines.find(l => l.name === 'Jason Day').series === 761 && day10.highGame === 300, String(day10.highGame));

// --- a night held as totals (teamTotals), on the fixture ---------------------------------------------
{
  const fx2 = JSON.parse(JSON.stringify(fx));
  fx2.weeks.push({
    number: 2, date: '2026-09-15',
    scores: [{ playerId: 'p4', games: [200, 200, 200] }],                              // one line known first hand
    teamTotals: [{ teamId: 'a', series: 1800, hdcpSeries: 2000, games: 3 }, { teamId: 'b', series: 1700, hdcpSeries: 1900, games: 3 }],
    matches: [{ homeTeamId: 'a', awayTeamId: 'b', lanes: '1-2', homePoints: 3, awayPoints: 1 }],
  });
  const mt = build(fx2);
  const ta = mt.teams.find(x => x.id === 'a').weeks.find(w => w.number === 2);
  const tb = mt.teams.find(x => x.id === 'b').weeks.find(w => w.number === 2);
  check('a team night held as totals carries its series, handicap series, points and no game scores',
        ta.totalsOnly && ta.series === 1800 && ta.hdcpSeries === 2000 && ta.gameTotals.length === 0 && ta.points === 3 && tb.points === 1 && ta.opponentHdcpSeries === 1900,
        JSON.stringify([ta.series, ta.hdcpSeries, ta.gameTotals, ta.points]));
  check('and the season totals take the night in: pins, handicap pins and games',
        mt.teams.find(x => x.id === 'a').pins >= 1800 && mt.teams.find(x => x.id === 'a').hdcpPins >= 2000 && mt.teams.find(x => x.id === 'a').games >= 3, '');
  check('a line the week does give still counts for its bowler and is listed, without changing the team\'s totals',
        mt.players.find(p => p.id === 'p4').weeks.some(w => w.number === 2 && w.series === 600) && tb.lines.length === 1 && tb.series === 1700, String(tb.series));
  check('a week held as totals leaves the league\'s weekly scoring average out',
        mt.summary.byWeek.find(w => w.week === 2).average === null && mt.summary.byWeek.find(w => w.week === 2).totalsOnly === true, '');
}

// --- weeks 11 and 12: the 12/1 sheet, and the 11/24 night it implies -----------------------------------
live = at(12);
const STAND12 = {1:[17,23217,30765],2:[25.5,27345,31455],3:[24,30583,31936],4:[21.5,28704,31458],5:[20,25019,31160],6:[33.5,31277,32420],7:[21,26030,31112],8:[19.5,24207,31041],9:[22,26305,31321],10:[27,29773,31912],11:[31,28406,31652],12:[31.5,29656,32077],13:[27,31690,32398],14:[24,27576,31656],15:[26,30263,31793],16:[24,25313,31334],17:[20,25380,30933],18:[19.5,20933,30566],19:[31,27937,32155],20:[14,25350,30657],21:[21,27769,31717],22:[20.5,28963,31564],23:[25,23032,31054],24:[30.5,31962,32259]};
const off12 = Object.keys(STAND12).filter(n => {
  const t = team(n), s = STAND12[n];
  return through(n, 12) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 12 match the sheet', !off12.length,
      off12.map(n => n + ': ' + [through(n, 12), team(n).pins, team(n).hdcpPins] + ' v ' + STAND12[n]).join('; '));
const REV12 = {1:[891,875,836,2602,0],2:[936,878,994,2808,4],3:[915,888,860,2663,4],4:[889,821,873,2583,0],5:[867,890,852,2609,1],6:[907,976,885,2768,4],7:[903,897,850,2650,3],8:[883,754,852,2489,0],9:[906,856,886,2648,1],10:[807,836,889,2532,3],11:[844,880,971,2695,3],12:[782,891,853,2526,1],13:[871,974,851,2696,3],14:[924,839,883,2646,3],15:[1010,817,799,2626,1],16:[803,786,888,2477,1],17:[861,776,909,2546,0],18:[1038,851,783,2672,2],19:[877,901,956,2734,4],20:[794,852,856,2502,2],21:[880,989,848,2717,3],22:[879,899,872,2650,1],23:[877,816,867,2560,1],24:[864,930,896,2690,3]};
const offRev12 = Object.keys(REV12).filter(n => {
  const w = night(n, 12);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV12[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 12 match the sheet', !offRev12.length,
      offRev12.map(n => n + ': ' + night(n, 12).hdcpGameTotals.concat([night(n, 12).hdcpSeries, night(n, 12).points]) + ' v ' + REV12[n]).join('; '));
const HT12 = {'Ed Curtis':687,'Rick Goodwin':634,'Paul Presswood':599,'Marty Tate':682,'Leon Farmer':716,'Terry Cranfield':674,'Tony Bullington':667,'Wesley Hicks':751,'Toby Crisp':698,'Wendell Defriece':750,'Robbie Defriece':558,'Keith White':657,'Jason Thompson':599,'Ben Deloach':582,'Jason Seda-Haas':673,'Darius Thompson':729,'Aaron Jones':630,'Dale Dutcher':659,'Daryl Blair':669,'Don Dansby':651,'Spencer Foutz':671,'Cam Miller':776,'Worm Davis':638,'Alex Davis':683,'Benson Colburn':582,'Jim Sedgwick':707,'James Gruver':686,'James Duffee':621,'Matthew Spicer':636,'Steve Smith':624,'Nick Grabe':636,'Mike Davis':638,'Starr Jensen':591,'Rodney Benefield':728,'Tim Charleson':721,'Darrell Smith':607,'Bobby Bryant':592,'Kamus Thompson':606,'Derek Banther':639,'Avery Rhoden':606,'Bryan Martin':681,'Josh Bomboy':686,'Josh Malek':750,'Jimmy Malek':705,'John Smeltzer':554,'Randy Dockery':632,'Cody LaCroix':627,'Jayson Scoggins':694,'Shayne Terry':573,'Chad Green':693,'Lynn Collins':621,'Steven Adler':660,'Grant Benton':722,'Yogi Cabrera':689,'Mitchell Mayo':643,'Duane Mayo':619,'Mark Youngblood':695,'Hunter Moffitt':775,'Chris Daughtry':562,'Cameron Compton':707,'Ken Ellis':565,'Richard Simpson':611,'Joey Zinn':688,'Michael Kimble':682,'Butch Finkbeiner':666,'Treifor Grant':679,'Paul Queen':667,'Bill Rogers':660,'Tanner Collins':702,'Chuck Broesche':635,'Mark Thompson':732,'Jared King':665,'Jesse Cabrera':669,'Thomas Woody':612,'Tim Berthianne':549,'Keith Jackson':672,'Coty Rymer':690,'Sam Hunter':680,'Todd Deluca':609,'John Hancock':738,'Porky Davis':657,'Bryant Johns':625,'Dave Terhune':731,'Lenny Kersten':637,'Matt Rayfield':644,'Jimmy Campbell':606,'Tyler Green':658,'Jason Richards':652,'Aaron White':660,'Michael Shipley':685,'Jason Day':633,'Oliver Lawson':712};
const offHt12 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 12).forEach(w => w.lines.forEach(l => {
  if (HT12[l.name] != null && l.hdcpSeries !== HT12[l.name]) offHt12.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT12[l.name]);
})));
check('all ' + Object.keys(HT12).length + ' printed bowler handicap totals for week 12 match', !offHt12.length, offHt12.join('; '));
const PLACES12 = [6, 12, 19, 11, 24, 13, 10, 15, 2, 23, 3, 14, 16, 9, 4, 21, 7, 22, 5, 17, 8, 18, 1, 20];
const rank12 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-12 sheet does', rank12.join(' ') === PLACES12.join(' '), rank12.join(' '));
check('six subs fit their teams\' printed totals: Dansby for 9 Pin City, Spicer for NBO, Benton for Armenian Noodle, Kimble for Ruthless, Martin for Team 10, Richards for Stars & Strikes',
      games(5, 12) === '867,890,852' && games(7, 12) === '903,897,850' && games(13, 12) === '871,974,851' && games(17, 12) === '861,776,909' && games(10, 12) === '807,836,889' && games(23, 12) === '877,816,867',
      [5, 7, 13, 17, 10, 23].map(n => games(n, 12)).join(' | '));
check('Colburn, Rhoden and Hancock are printed under their own teams but bowled for Nutz, Team 10 and Team 21',
      games(15, 12) === '1010,817,799' && games(10, 12) === '807,836,889' && games(21, 12) === '880,989,848' &&
      night(15, 12).lines.some(l => l.name === 'Benson Colburn') && night(10, 12).lines.some(l => l.name === 'Avery Rhoden') && night(21, 12).lines.some(l => l.name === 'John Hancock') &&
      !night(6, 12).lines.some(l => l.name === 'Benson Colburn') && !night(17, 12).lines.some(l => l.name === 'Avery Rhoden') && !night(22, 12).lines.some(l => l.name === 'John Hancock'),
      [15, 10, 21].map(n => games(n, 12)).join(' | '));
const richards = live.players.find(p => p.name === 'Jason Richards');
check('Jason Richards\' first night is on a handicap off the 191 he bowled (26), for Stars & Strikes',
      richards.handicapByWeek[12] === 26 && richards.pins === 574 && richards.games === 3 && night(23, 12).lines.some(l => l.name === 'Jason Richards'),
      richards.handicapByWeek[12] + ' ' + richards.pins + '/' + richards.games);
const blinds12 = ['Steve Smith', 'James Duffee', 'Cody LaCroix'].map(n => live.players.find(p => p.name === n));
check('the three blinds on 12/1 stay out of the averages (Steve 6116 over 30)', blinds12[0].pins === 6116 && blinds12[0].games === 30 && blinds12[1].pins === 4062 && blinds12[2].pins === 7209, blinds12.map(p => p.pins + '/' + p.games).join(' '));
check('Hunter Moffitt\'s 300 is his night\'s 754', night(15, 12).lines.find(l => l.name === 'Hunter Moffitt').series === 754 && live.players.find(p => p.name === 'Hunter Moffitt').highGame === 300, '');

// 11/24, held as totals
const w11 = live.teams.map(t => night(+t.id.slice(1), 11));
check('11/24: all 24 teams have the night, 48 points between them, and every match adds to 4',
      w11.length === 24 && w11.every(w => w && w.points != null) && w11.reduce((a, w) => a + w.points, 0) === 48 &&
      live.matches.filter(m => m.week === 11).every(m => m.homePoints + m.awayPoints === 4), String(w11.reduce((a, w) => a + w.points, 0)));
check('11/24 is held as totals: no team game scores, but a series and handicap series for every team',
      w11.every(w => w.totalsOnly && w.gameTotals.length === 0 && w.series > 1500 && w.hdcpSeries >= w.series), '');
check('season points close at 576 (12 weeks of 48)', live.teams.reduce((a, t) => a + t.points, 0) === 576, String(live.teams.reduce((a, t) => a + t.points, 0)));
const steve = live.players.find(p => p.name === 'Steve Smith');
check('Steve Smith\'s own 11/24 card (232, 212, 236 for 680) agrees with the sheet\'s totals: 5436 over 27 then 680 over 3 is 6116 over 30',
      night(8, 11).lines.some(l => l.name === 'Steve Smith' && l.series === 680) && steve.pins === 6116 && steve.games === 30 && steve.handicapByWeek[12] === 15, steve.pins + '/' + steve.games + ' ' + steve.handicapByWeek[12]);

// --- week 13: the same checks against the 12/8 sheet -------------------------------------------------
live = at(13);
const STAND13 = {1:[19,25211,33365],2:[25.5,29591,34046],3:[25,33091,34552],4:[24.5,31273,34243],5:[23,27235,33868],6:[36.5,33896,35117],7:[21,28046,33527],8:[20.5,26217,33618],9:[23,28491,33909],10:[27,32143,34429],11:[32,30681,34161],12:[33.5,32094,34656],13:[30,34350,35070],14:[24,29824,34213],15:[30,32990,34544],16:[25,27226,33712],17:[24,27548,33617],18:[22.5,22692,33126],19:[33,30273,34740],20:[18,27722,33395],21:[24,30146,34448],22:[22.5,31283,34154],23:[26,25046,33743],24:[34.5,34714,35041]};
const off13 = Object.keys(STAND13).filter(n => {
  const t = team(n), s = STAND13[n];
  return through(n, 13) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 13 match the sheet', !off13.length,
      off13.map(n => n + ': ' + [through(n, 13), team(n).pins, team(n).hdcpPins] + ' v ' + STAND13[n]).join('; '));
const REV13 = {1:[885,891,824,2600,2],2:[801,885,905,2591,0],3:[942,829,845,2616,1],4:[947,963,875,2785,3],5:[860,899,949,2708,3],6:[864,891,942,2697,3],7:[789,842,784,2415,0],8:[836,861,880,2577,1],9:[776,999,813,2588,1],10:[832,803,882,2517,0],11:[809,898,802,2509,1],12:[801,892,886,2579,2],13:[911,883,878,2672,3],14:[834,858,865,2557,0],15:[932,900,919,2751,4],16:[776,829,773,2378,1],17:[917,881,886,2684,4],18:[876,826,858,2560,3],19:[921,819,845,2585,2],20:[881,920,937,2738,4],21:[966,758,1007,2731,3],22:[900,819,871,2590,2],23:[843,901,945,2689,1],24:[904,962,916,2782,4]};
const offRev13 = Object.keys(REV13).filter(n => {
  const w = night(n, 13);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV13[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 13 match the sheet', !offRev13.length,
      offRev13.map(n => n + ': ' + night(n, 13).hdcpGameTotals.concat([night(n, 13).hdcpSeries, night(n, 13).points]) + ' v ' + REV13[n]).join('; '));
const HT13 = {'Ken Grizzard':687,'Ed Curtis':609,'Paul Presswood':601,'Marty Tate':703,'Leon Farmer':700,'Jon Boxwell':693,'Terry Cranfield':565,'Wesley Hicks':633,'Toby Crisp':624,'Wendell Defriece':672,'Robbie Defriece':698,'Keith White':622,'Jason Thompson':648,'Ben Deloach':685,'Jason Seda-Haas':759,'Darius Thompson':693,'Aaron Jones':623,'Daryl Blair':645,'Don Dansby':695,'Jason Richards':745,'Spencer Foutz':645,'Cam Miller':653,'Worm Davis':681,'Alex Davis':718,'Davis Segui':549,'Jim Sedgwick':612,'James Gruver':618,'James Duffee':636,'Steve Smith':577,'Nick Grabe':674,'Mike Davis':717,'Starr Jensen':609,'Rodney Benefield':632,'Tim Charleson':617,'Darrell Smith':646,'Bobby Bryant':693,'Jeremy Malek':595,'Kamus Thompson':581,'John Jenner':682,'Derek Banther':659,'Josh Bomboy':658,'Josh Malek':610,'Jimmy Malek':626,'John Smeltzer':615,'Randy Dockery':622,'Cody LaCroix':686,'Jayson Scoggins':606,'Shayne Terry':665,'Chad Green':671,'Lynn Collins':653,'Chris Neal':677,'Steven Adler':671,'Yogi Cabrera':583,'Mitchell Mayo':694,'Duane Mayo':692,'Mark Youngblood':588,'Hunter Moffitt':627,'Chris Daughtry':627,'Cameron Compton':728,'Briton Helton':769,'John Linan':585,'Stan Stinnett':574,'Matt Linan':623,'Stonewall Stinnett':596,'Hamilton Hickman':619,'Ken Ellis':667,'Richard Simpson':585,'Joey Zinn':813,'Butch Finkbeiner':577,'Treifor Grant':587,'Paul Queen':732,'Bill Rogers':664,'Tanner Collins':673,'Chuck Broesche':667,'Mark Thompson':606,'Jared King':639,'Thomas Woody':653,'Tim Berthianne':648,'Joe Morgan':740,'Keith Jackson':697,'Coty Rymer':662,'Sam Hunter':659,'Todd Deluca':628,'Matt Clark':782,'Porky Davis':719,'Bryant Johns':556,'Dave Terhune':651,'Lenny Kersten':664,'Al Vietor':676,'Matt Rayfield':631,'Jimmy Campbell':693,'Tyler Green':689,'Aaron White':697,'Michael Shipley':668,'Jason Day':736,'Oliver Lawson':681};
const offHt13 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 13).forEach(w => w.lines.forEach(l => {
  if (HT13[l.name] != null && l.hdcpSeries !== HT13[l.name]) offHt13.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT13[l.name]);
})));
check('all ' + Object.keys(HT13).length + ' printed bowler handicap totals for week 13 match', !offHt13.length, offHt13.join('; '));
const PLACES13 = [6, 24, 12, 19, 11, 13, 15, 10, 23, 2, 3, 16, 4, 21, 14, 17, 9, 5, 22, 18, 7, 8, 1, 20];
const rank13 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-13 sheet does', rank13.join(' ') === PLACES13.join(' '), rank13.join(' '));
check('two subs, Don Dansby and Jason Richards, both bowled for 9 Pin City, whose totals only fit that way',
      games(5, 13) === '860,899,949' && night(5, 13).lines.some(l => l.name === 'Don Dansby') && night(5, 13).lines.some(l => l.name === 'Jason Richards'), games(5, 13));
const blinds13 = ['Ed Curtis', 'Jim Sedgwick', 'James Gruver', 'Starr Jensen', 'Spencer Foutz', 'Hunter Moffitt', 'Chris Daughtry'];
check('the seven blinds stay out of the averages (pins and games the same as after week 12)',
      blinds13.every(n => { const p = live.players.find(x => x.name === n), q = at(12).players.find(x => x.name === n); return p.pins === q.pins && p.games === q.games; }), '');
check('Team 18 is THE REAL THANG', live.teams.find(t => t.id === 't18').name === 'THE REAL THANG', live.teams.find(t => t.id === 't18').name);

// --- week 14: the 12/15 sheet, whose substitutes page was not sent ------------------------------------------
live = at(14);
const STAND14 = {1:[19,27153,35943],2:[26.5,31776,36564],3:[29,35776,37339],4:[25.5,33682,36856],5:[26,29357,36434],6:[40.5,36627,37962],7:[23,30134,36029],8:[20.5,28337,36218],9:[23,30611,36431],10:[31,34655,37100],11:[32,32905,36628],12:[33.5,34619,37325],13:[31,36998,37766],14:[25,32041,36742],15:[32,35551,37126],16:[27,29262,36234],17:[27,29635,36151],18:[26.5,24541,35731],19:[36,32675,37394],20:[22,30045,36063],21:[24,32235,36879],22:[25.5,33764,36878],23:[30,27319,36613],24:[36.5,37166,37520]};
const off14 = Object.keys(STAND14).filter(n => {
  const t = team(n), s = STAND14[n];
  return through(n, 14) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 14 match the sheet', !off14.length,
      off14.map(n => n + ': ' + [through(n, 14), team(n).pins, team(n).hdcpPins] + ' v ' + STAND14[n]).join('; '));
const REV14 = {1:[878,859,841,2578,0],2:[857,819,842,2518,1],3:[873,978,936,2787,4],4:[845,895,873,2613,1],5:[801,857,908,2566,3],6:[921,953,971,2845,4],7:[818,838,846,2502,2],8:[845,847,908,2600,0],9:[794,861,867,2522,0],10:[904,895,872,2671,4],11:[801,799,867,2467,0],12:[857,938,874,2669,0],13:[880,921,895,2696,1],14:[863,836,830,2529,1],15:[877,847,858,2582,2],16:[917,821,784,2522,2],17:[759,862,913,2534,3],18:[813,900,892,2605,4],19:[898,844,912,2654,3],20:[860,886,922,2668,4],21:[789,903,739,2431,0],22:[925,955,844,2724,3],23:[854,1017,999,2870,4],24:[752,865,862,2479,2]};
const offRev14 = Object.keys(REV14).filter(n => {
  const w = night(n, 14);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV14[n].join(',');
});
check('every team\'s three handicap game totals, series and points in week 14 match the sheet', !offRev14.length,
      offRev14.map(n => n + ': ' + night(n, 14).hdcpGameTotals.concat([night(n, 14).hdcpSeries, night(n, 14).points]) + ' v ' + REV14[n]).join('; '));
const HT14 = {'Ed Curtis':634,'Rick Goodwin':662,'Paul Presswood':676,'Marty Tate':606,'Jon Boxwell':624,'Terry Cranfield':582,'Tony Bullington':699,'Wesley Hicks':613,'Toby Crisp':703,'Wendell Defriece':677,'Robbie Defriece':734,'Keith White':673,'Jason Thompson':678,'Ben Deloach':566,'Jason Seda-Haas':683,'Darius Thompson':686,'Aaron Jones':652,'Daryl Blair':710,'Spencer Foutz':713,'Cam Miller':694,'Alex Davis':661,'Davis Segui':634,'Jim Sedgwick':629,'James Gruver':618,'James Duffee':621,'Steve Smith':593,'Mike Davis':666,'Starr Jensen':688,'Rodney Benefield':618,'Tim Charleson':632,'Darrell Smith':676,'Bobby Bryant':596,'Jeremy Malek':629,'Kamus Thompson':663,'John Jenner':692,'Derek Banther':687,'Josh Bomboy':622,'Josh Malek':601,'Jimmy Malek':641,'John Smeltzer':603,'Randy Dockery':731,'Cody LaCroix':536,'Jayson Scoggins':693,'Shayne Terry':709,'Chad Green':657,'Lynn Collins':648,'Steven Adler':746,'Yogi Cabrera':656,'Mitchell Mayo':624,'Duane Mayo':670,'Mark Youngblood':579,'Hunter Moffitt':627,'Chris Daughtry':627,'Cameron Compton':619,'Briton Helton':709,'John Linan':586,'Stan Stinnett':637,'Matt Linan':647,'Stonewall Stinnett':652,'Hamilton Hickman':648,'Ken Ellis':631,'Richard Simpson':619,'Butch Finkbeiner':628,'Paul Queen':652,'Jerry Lance':638,'Bill Rogers':687,'Tanner Collins':687,'Chuck Broesche':745,'Mark Thompson':573,'Jared King':649,'Thomas Woody':641,'Tim Berthianne':618,'Joe Morgan':834,'Keith Jackson':575,'Coty Rymer':655,'Sam Hunter':630,'Todd Deluca':594,'Matt Clark':552,'Bryant Johns':707,'Dave Terhune':624,'Lenny Kersten':726,'John Hancock':667,'Al Vietor':811,'Matt Rayfield':654,'Aaron White':624,'Michael Shipley':591,'Jason Day':603,'Oliver Lawson':661};
const offHt14 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 14).forEach(w => w.lines.forEach(l => {
  if (HT14[l.name] != null && l.hdcpSeries !== HT14[l.name]) offHt14.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT14[l.name]);
})));
check('all ' + Object.keys(HT14).length + ' printed bowler handicap totals for week 14 match', !offHt14.length, offHt14.join('; '));
const PLACES14 = [6, 24, 19, 12, 15, 11, 13, 10, 23, 3, 16, 17, 2, 18, 5, 22, 4, 14, 21, 9, 7, 20, 8, 1];
const rank14 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-14 sheet does', rank14.join(' ') === PLACES14.join(' '), rank14.join(' '));
check('season points close at 672 (14 weeks of 48)', live.teams.reduce((a, t) => a + t.points, 0) === 672, String(live.teams.reduce((a, t) => a + t.points, 0)));
check('the House Hacks gap is John Brogdon\'s 274 game and 714 series, as the top-scores list says',
      night(6, 14).lines.some(l => l.name === 'John Brogdon' && l.series === 714 && Math.max.apply(null, l.games) === 274), '');
const gapLines = live.teams.map(t => t.weeks.find(w => w.number === 14)).filter(Boolean).reduce((a, w) => a.concat(w.lines.filter(l => l.placeholder)), []);
check('five unnamed substitute entries stay off the bowler lists (two of them stand for two bowlers each)',
      gapLines.length === 5 && live.players.filter(p => p.placeholder && p.substitute && /12\/15/.test(p.name)).length === 5 && live.players.filter(p => p.bowlers === 2 && /12\/15/.test(p.name)).length === 2,
      gapLines.map(l => l.name).join('; '));
check('Joe Morgan\'s 300 makes his night 777', night(20, 14).lines.find(l => l.name === 'Joe Morgan').series === 777 && live.players.find(p => p.name === 'Joe Morgan').highGame === 300, '');

// --- week 15: the 12/22 sheet, again without its substitutes page; Nutz Out Da Back forfeited -------------------
live = at(15);
const STAND15 = {1:[22,29211,38604],2:[26.5,33991,39133],3:[32,38527,40183],4:[25.5,36017,39395],5:[28,31560,39096],6:[44.5,39338,40748],7:[24,32194,38503],8:[21.5,30198,38658],9:[27,32844,39072],10:[32,37325,39929],11:[34,35249,39224],12:[34.5,36947,39794],13:[34,39612,40431],14:[28,34259,39275],15:[32,35551,37126],16:[29,31320,38781],17:[31,31864,38788],18:[28.5,26418,38355],19:[40,35230,40201],20:[22,32105,38582],21:[27,34440,39438],22:[29.5,36263,39590],23:[30,29359,39271],24:[37.5,39776,40157]};
const off15 = Object.keys(STAND15).filter(n => {
  const t = team(n), s = STAND15[n];
  return through(n, 15) !== s[0] || t.pins !== s[1] || t.hdcpPins !== s[2];
});
check('every team\'s points, scratch and pins + hdcp after week 15 match the sheet', !off15.length,
      off15.map(n => n + ': ' + [through(n, 15), team(n).pins, team(n).hdcpPins] + ' v ' + STAND15[n]).join('; '));
const REV15 = {1:[897,894,870,2661,3],2:[893,799,877,2569,0],3:[902,1064,878,2844,3],4:[830,835,874,2539,0],5:[823,910,929,2662,2],6:[995,916,875,2786,4],7:[795,810,869,2474,1],8:[767,840,833,2440,1],9:[870,911,860,2641,4],10:[875,926,1028,2829,1],11:[749,902,945,2596,2],12:[843,720,906,2469,1],13:[925,853,887,2665,3],14:[808,867,858,2533,3],16:[832,925,790,2547,2],17:[871,865,901,2637,4],18:[895,884,845,2624,2],19:[976,905,926,2807,4],20:[848,875,796,2519,0],21:[913,867,779,2559,3],22:[895,885,932,2712,4],23:[912,884,862,2658,0],24:[891,871,875,2637,1]};
const offRev15 = Object.keys(REV15).filter(n => {
  const w = night(n, 15);
  return w.hdcpGameTotals.concat([w.hdcpSeries, w.points]).join(',') !== REV15[n].join(',');
});
check('the other 23 teams\' three handicap game totals, series and points in week 15 match the sheet', !offRev15.length,
      offRev15.map(n => n + ': ' + night(n, 15).hdcpGameTotals.concat([night(n, 15).hdcpSeries, night(n, 15).points]) + ' v ' + REV15[n]).join('; '));
const HT15 = {'Ken Grizzard':635,'Rick Goodwin':649,'Paul Presswood':731,'Marty Tate':646,'Leon Farmer':624,'Jon Boxwell':605,'Terry Cranfield':667,'Wesley Hicks':673,'Toby Crisp':689,'Wendell Defriece':715,'Robbie Defriece':690,'Keith White':750,'Jason Thompson':569,'Ben Deloach':654,'Jason Seda-Haas':646,'Darius Thompson':670,'Aaron Jones':624,'Daryl Blair':591,'Spencer Foutz':771,'Cam Miller':730,'Alex Davis':706,'Davis Segui':640,'Jim Sedgwick':595,'James Gruver':618,'James Duffee':621,'Nick Grabe':569,'Mike Davis':637,'Starr Jensen':654,'Rodney Benefield':627,'Tim Charleson':774,'Darrell Smith':622,'Bobby Bryant':618,'Jeremy Malek':674,'Kamus Thompson':682,'John Jenner':722,'Derek Banther':751,'Josh Bomboy':663,'Jimmy Malek':692,'John Smeltzer':633,'Randy Dockery':618,'Cody LaCroix':696,'Jayson Scoggins':612,'Shayne Terry':543,'Chad Green':686,'Lynn Collins':664,'Steven Adler':673,'Yogi Cabrera':600,'Mitchell Mayo':627,'Duane Mayo':629,'Mark Youngblood':677,'John Linan':630,'Stan Stinnett':612,'Matt Linan':618,'Stonewall Stinnett':687,'Ken Ellis':659,'Richard Simpson':600,'Butch Finkbeiner':652,'Paul Queen':610,'Jerry Lance':709,'Bill Rogers':653,'Tanner Collins':662,'Chuck Broesche':680,'Mark Thompson':775,'Jared King':690,'Jesse Cabrera':620,'Thomas Woody':611,'Tim Berthianne':666,'Keith Jackson':622,'Coty Rymer':692,'Sam Hunter':618,'Todd Deluca':679,'Matt Clark':570,'Porky Davis':609,'Bryant Johns':736,'Dave Terhune':693,'John Hancock':674,'Al Vietor':647,'Matt Rayfield':672,'Jimmy Campbell':662,'Aaron White':624,'Michael Shipley':661,'Jason Day':695,'Oliver Lawson':657};
const offHt15 = [];
live.teams.forEach(t => t.weeks.filter(w => w.number === 15).forEach(w => w.lines.forEach(l => {
  if (HT15[l.name] != null && l.hdcpSeries !== HT15[l.name]) offHt15.push(l.name + ' ' + l.hdcpSeries + ' v ' + HT15[l.name]);
})));
check('all ' + Object.keys(HT15).length + ' printed bowler handicap totals for week 15 match', !offHt15.length, offHt15.join('; '));
const PLACES15 = [6, 19, 24, 12, 13, 11, 3, 10, 15, 17, 23, 22, 16, 18, 14, 5, 21, 9, 2, 4, 7, 1, 20, 8];
const rank15 = live.teams.slice().sort((a, b) => a.trend[a.trend.length - 1].rank - b.trend[b.trend.length - 1].rank).map(t => +t.id.slice(1));
check('the team standings place all 24 teams as the week-15 sheet does', rank15.join(' ') === PLACES15.join(' '), rank15.join(' '));
check('season points close at 720 (15 weeks of 48)', live.teams.reduce((a, t) => a + t.points, 0) === 720, String(live.teams.reduce((a, t) => a + t.points, 0)));
const nutz = night(15, 15), buddies = night(22, 15);
check('Nutz Out Da Back forfeited: no scores, no points, Bowling Buddies 4-0',
      nutz.lines.length === 0 && nutz.series === 0 && nutz.points === 0 && nutz.result === 'L' && buddies.points === 4 && buddies.result === 'W' && /did not bowl/.test(buddies.note || ''),
      JSON.stringify([nutz.lines.length, nutz.series, nutz.points, buddies.points, buddies.note]));
check('a forfeit has no margin, on either team page or in the matches list',
      nutz.margin === null && buddies.margin === null && nutz.forfeit === true && buddies.forfeit === true &&
      live.matches.filter(m => m.week === 15 && m.forfeit).length === 1 && live.matches.filter(m => m.week === 15 && m.forfeit)[0].margin === null &&
      live.matches.filter(m => m.week === 15 && !m.forfeit).every(m => typeof m.margin === 'number'),
      JSON.stringify([nutz.margin, buddies.margin]));
check('the four blinds printed for Nutz Out Da Back did not count: no pins or games moved',
      ['Hunter Moffitt', 'Chris Daughtry', 'Cameron Compton', 'Briton Helton'].every(n => {
        const a = live.players.find(p => p.name === n); return a.games === { 'Hunter Moffitt': 30, 'Chris Daughtry': 30, 'Cameron Compton': 42, 'Briton Helton': 24 }[n];
      }), '');
const subs15 = live.teams.map(t => t.weeks.find(w => w.number === 15)).filter(Boolean).reduce((a, w) => a.concat(w.lines.filter(l => l.placeholder)), []);
check('seven unnamed substitute entries stay off the bowler lists (two of them stand for two bowlers each)',
      subs15.length === 7 && subs15.every(l => /12\/22/.test(l.name)) && live.players.filter(p => p.placeholder && p.substitute && /12\/22/.test(p.name)).length === 7 &&
      live.players.filter(p => p.bowlers === 2 && /12\/22/.test(p.name)).length === 2,
      subs15.map(l => l.name).join('; '));
check('Old School\'s 1033 team game (902, 1064 with handicap) and 2751 series are the sheet\'s',
      night(3, 15).hdcpGameTotals.join(',') === '902,1064,878' && night(3, 15).gameTotals.join(',') === '871,1033,847' && night(3, 15).series === 2751, '');

// the new rules, on the fixture
{
  const fx2 = JSON.parse(JSON.stringify(fx));
  fx2.players[1].noBook = true;                       // Lent Lou: first night off the 200 he bowled
  fx2.players[1].entryAverage = 200;
  fx2.weeks[0].scores[1] = { playerId: 'p2', teamId: 'b', games: [200, 200, 200], outOfAverage: [3] };
  fx2.weeks.push({ number: 2, date: '2026-09-15', scores: [{ playerId: 'p2', teamId: 'b', games: [150, 150, 150] }], matches: [] });
  const mm = build(fx2);
  const lou = mm.players.find(p => p.id === 'p2');
  check('an outOfAverage game counts in the night\'s series but not in games, pins or average',
        lou.weeks[0].series === 600 && lou.games === 5 && lou.pins === 400 + 450, lou.games + '/' + lou.pins);
  check('a noBook bowler is handicapped off their average so far from the second night',
        lou.handicapByWeek[1] === handicapOf(200) && lou.handicapByWeek[2] === handicapOf(200), JSON.stringify(lou.handicapByWeek));
}
function handicapOf(avg) { return Math.max(0, Math.floor((220 - avg) * 0.9)); }

console.log(ok.map(s => '  ok  ' + s).join('\n'));
console.log(fails.length ? '\nFAILED:\n' + fails.map(s => '  x  ' + s).join('\n')
                         : '\nall line-rule assertions passed');
process.exit(fails.length ? 1 : 0);
