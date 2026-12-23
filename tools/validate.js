#!/usr/bin/env node
/*
 * Sanity-checks data/league.js. Run it after adding a week:
 *
 *   node tools/validate.js
 *
 * Errors exit non-zero; warnings are things worth a second look (a bowler with
 * the wrong number of games, a suspiciously high score) but not breakage.
 */
'use strict';

var path = require('path');
var file = path.join(__dirname, '..', 'data', 'league.js');

global.window = {};
require(file);
var data = global.window.LEAGUE_DATA;

var errors = [];
var warnings = [];

function err(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

if (!data || typeof data !== 'object') {
  console.error('data/league.js did not set window.LEAGUE_DATA to an object.');
  process.exit(1);
}

var scoring = data.scoring || {};
var expectedGames = scoring.gamesPerWeek || 3;

/* ---- teams and players ---- */

var teamIds = {};
(data.teams || []).forEach(function (team, i) {
  var where = 'teams[' + i + ']';
  if (!team.id) err(where + ' has no id.');
  else if (teamIds[team.id]) err('Duplicate team id "' + team.id + '".');
  else teamIds[team.id] = team;
  if (!team.name) err(where + ' ("' + team.id + '") has no name.');
});

var playerIds = {};
(data.players || []).forEach(function (player, i) {
  var where = 'players[' + i + ']';
  if (!player.id) err(where + ' has no id.');
  else if (playerIds[player.id]) err('Duplicate player id "' + player.id + '".');
  else playerIds[player.id] = player;
  if (!player.name) err(where + ' ("' + player.id + '") has no name.');
  /* Only a substitute may be teamless; every line of theirs then has to say
     which team it was bowled for (checked with the weeks below). */
  if (!player.teamId) {
    if (!player.substitute) err('Player "' + (player.name || player.id) + '" has no teamId.');
  } else if (!teamIds[player.teamId]) {
    err('Player "' + (player.name || player.id) + '" is on unknown team "' + player.teamId + '".');
  }
  (player.pinAdjustments || []).forEach(function (a) {
    if (typeof a.pins !== 'number' || typeof a.afterWeek !== 'number') {
      err('Player "' + (player.name || player.id) + '" has a pin adjustment without numeric pins and afterWeek.');
    }
    if (!a.inTeam && !(a.teamId || player.teamId)) {
      err('Player "' + (player.name || player.id) + '" has a pin adjustment but no team for it to count toward.');
    }
  });
});

if (!Object.keys(teamIds).length) err('No teams defined.');
if (!Object.keys(playerIds).length) err('No players defined.');

/* ---- weeks ---- */

var weekNumbers = {};
(data.weeks || []).forEach(function (week, i) {
  var label = 'Week ' + (week.number != null ? week.number : '[index ' + i + ']');

  if (typeof week.number !== 'number') err(label + ': "number" must be a number.');
  else if (weekNumbers[week.number]) err('Week ' + week.number + ' appears twice.');
  else weekNumbers[week.number] = true;

  if (week.date && !/^\d{4}-\d{2}-\d{2}$/.test(week.date)) {
    err(label + ': date "' + week.date + '" should be YYYY-MM-DD.');
  }

  var seen = {};
  var lines = {};
  var slotLines = {};      /* per team and game slot, how many bowlers threw it */
  (week.scores || []).forEach(function (line) {
    var who = line.playerId;
    if (!playerIds[who]) {
      err(label + ': score for unknown player "' + who + '".');
      return;
    }
    var name = playerIds[who].name;
    if (seen[who]) err(label + ': two score lines for ' + name + '.');
    seen[who] = true;

    /* The team this line counts for: its own teamId, else the bowler's. */
    if (line.teamId != null && !teamIds[line.teamId]) {
      err(label + ': ' + name + ' is bowling for unknown team "' + line.teamId + '".');
    }
    var forTeam = line.teamId || playerIds[who].teamId;
    if (!forTeam) {
      err(label + ': ' + name + ' has no team of their own, so the line needs a teamId.');
    } else {
      lines[forTeam] = (lines[forTeam] || 0) + 1;
      var slots = slotLines[forTeam] = slotLines[forTeam] || [];
      (Array.isArray(line.games) ? line.games : []).forEach(function (score, g) {
        if (typeof score === 'number') slots[g] = (slots[g] || 0) + 1;
      });
    }
    if (line.blind != null && typeof line.blind !== 'boolean') {
      err(label + ': ' + name + ' has blind set to something other than true/false.');
    }
    if (line.blind && playerIds[who].placeholder) {
      err(label + ': ' + name + ' is a placeholder, so their line cannot also be a blind.');
    }
    if (line.inAverage != null && (line.inAverage !== false || !line.blind)) {
      err(label + ': ' + name + ' has inAverage, which only a blind can carry, and only as false.');
    }

    if (!Array.isArray(line.games)) {
      err(label + ': ' + name + ' has no games array.');
      return;
    }
    line.games.forEach(function (score, g) {
      if (score === null) return;      /* a game the bowler did not bowl, when two share a slot */
      if (typeof score !== 'number' || !isFinite(score)) {
        err(label + ': ' + name + ' game ' + (g + 1) + ' is not a number (' + JSON.stringify(score) + ').');
      } else if (score < 0 || score > 300 * (playerIds[who].bowlers || 1)) {
        err(label + ': ' + name + ' game ' + (g + 1) + ' is ' + score + ' — outside 0–' + 300 * (playerIds[who].bowlers || 1) + '.');
      } else if (score > 290 && !playerIds[who].bowlers) {
        warn(label + ': ' + name + ' game ' + (g + 1) + ' is ' + score + '. Nice, but double-check it.');
      }
    });
    if (!line.games.some(function (score) { return typeof score === 'number'; })) {
      err(label + ': ' + name + ' has no scores in the games array.');
    }
    if (line.games.length !== expectedGames) {
      warn(label + ': ' + name + ' has ' + line.games.length + ' games, expected ' + expectedGames + '.');
    }
  });

  var bowling = {};
  var lanesUsed = {};
  (week.matches || []).forEach(function (match, m) {
    var where = label + ' match ' + (m + 1);
    [match.homeTeamId, match.awayTeamId].forEach(function (id) {
      if (!id) err(where + ': missing a team id.');
      else if (!teamIds[id]) err(where + ': unknown team "' + id + '".');
      else if (bowling[id]) err(where + ': ' + teamIds[id].name + ' is already in another match this week.');
      else bowling[id] = true;
    });
    if (match.homeTeamId && match.homeTeamId === match.awayTeamId) {
      err(where + ': a team cannot bowl itself.');
    }
    if (match.lanes != null) {
      if (!/^\d+-\d+$/.test(String(match.lanes))) {
        err(where + ': lanes "' + match.lanes + '" should look like "7-8".');
      } else if (lanesUsed[match.lanes]) {
        err(where + ': lanes ' + match.lanes + ' are already in use this week.');
      } else {
        lanesUsed[match.lanes] = true;
      }
    }

    var hasHome = typeof match.homePoints === 'number';
    var hasAway = typeof match.awayPoints === 'number';
    if (hasHome !== hasAway) {
      err(where + ': set both homePoints and awayPoints, or neither.');
    }
  });

  /* A night known only from totals: each team once, with numeric series and handicap series, and the
     week's matches must spell their points out since there are no game scores to work them from. */
  var totalsFor = {};
  (week.teamTotals || []).forEach(function (t, i) {
    var where = label + ' teamTotals ' + (i + 1);
    if (!teamIds[t.teamId]) err(where + ': unknown team "' + t.teamId + '".');
    else if (totalsFor[t.teamId]) err(where + ': ' + teamIds[t.teamId].name + ' is listed twice.');
    else totalsFor[t.teamId] = true;
    if (typeof t.series !== 'number' || typeof t.hdcpSeries !== 'number') {
      err(where + ': series and hdcpSeries must be numbers.');
    } else if (t.hdcpSeries < t.series) {
      err(where + ': the handicap series is lower than the scratch series.');
    }
  });
  if (Object.keys(totalsFor).length) {
    (week.matches || []).forEach(function (match, m) {
      if ((totalsFor[match.homeTeamId] || totalsFor[match.awayTeamId]) &&
          !(typeof match.homePoints === 'number' && typeof match.awayPoints === 'number')) {
        err(label + ' match ' + (m + 1) + ': a night held as totals needs the match points spelled out.');
      }
    });
  }

  /* Four-man teams (rule 1). More lines than that almost always means a
     bowler counted for the wrong team — a sub who needs a teamId. */
  Object.keys(lines).forEach(function (id) {
    var most = (slotLines[id] || []).reduce(function (m, n) { return Math.max(m, n || 0); }, 0);
    if (most > 4) {
      warn(label + ': ' + (teamIds[id] || {}).name + ' has ' + most +
           ' bowlers in one game; a team bowls four.');
    }
  });

  /* A roster that bowled but has no match is legal (a bye), just worth flagging. */
  Object.keys(teamIds).forEach(function (id) {
    var bowled = !!lines[id];
    if (bowled && (week.matches || []).length && !bowling[id]) {
      warn(label + ': ' + teamIds[id].name + ' has scores but no match recorded.');
    }
  });
});

/* ---- report ---- */

warnings.forEach(function (w) { console.log('  warning  ' + w); });
errors.forEach(function (e) { console.log('  ERROR    ' + e); });

var weeks = (data.weeks || []).length;
console.log(
  '\n' + Object.keys(teamIds).length + ' teams, ' +
  Object.keys(playerIds).length + ' bowlers, ' + weeks + ' week' + (weeks === 1 ? '' : 's') + ' — ' +
  (errors.length ? errors.length + ' error(s), ' : '') +
  warnings.length + ' warning(s).'
);

process.exit(errors.length ? 1 : 0);
