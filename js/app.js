/* Router and views. Hash routing keeps the whole thing hostable as static
   files — no server rewrites needed for the drill-down pages. */
(function () {
  'use strict';

  var el = UI.el;
  var APP_NAME = 'LeagueCraft';
  var model = null;
  var viewRoot = null;

  /* Sort and filter live outside the render so they survive tab switches. */
  var state = {
    players: { key: 'average', dir: 'desc' },
    teams: { key: 'points', dir: 'desc' },
    search: '',
    /* The leaderboard can leave out bowlers with only a few games, whose averages say little. */
    hideFewGames: false,
    teamWeek: {},
    /* Drill-down tables re-render by rebuilding the whole view, so their sort
       has to live out here or every header click would reset it. */
    teamResults: { key: 'week', dir: 'asc' },
    teamRoster: { key: 'average', dir: 'desc' },
    teamLines: { key: 'series', dir: 'desc' },
    playerWeeks: { key: 'week', dir: 'asc' },
    weekLines: { key: 'series', dir: 'desc' },
    /* Long league-wide lists start trimmed and expand on request. */
    showAllTeams: false,
    showAllBook: false,
    showAllWeekLines: false,
    /* 'season', or a half's number as a string. */
    teamScope: 'season',
  };

  /* ---------- helpers ---------- */

  function gameCount() {
    var fromData = 0;
    model.players.forEach(function (p) {
      p.weeks.forEach(function (w) { fromData = Math.max(fromData, w.games.length); });
    });
    return fromData || model.scoring.gamesPerWeek || 3;
  }

  function tabs(active) {
    return el('nav', { class: 'tabs', 'aria-label': 'League sections' }, [
      el('a', { href: '#/', 'aria-current': active === 'overview' ? 'page' : null }, 'Overview'),
      el('a', { href: '#/week', 'aria-current': active === 'week' ? 'page' : null }, 'Week'),
      el('a', { href: '#/bowlers', 'aria-current': active === 'players' ? 'page' : null }, 'Bowlers'),
      el('a', { href: '#/teams', 'aria-current': active === 'teams' ? 'page' : null }, 'Teams'),
      el('a', { href: '#/compare', 'aria-current': active === 'compare' ? 'page' : null }, 'Compare'),
      el('a', { href: '#/rules', 'aria-current': active === 'rules' ? 'page' : null }, 'Rules'),
    ]);
  }

  function pageHead(title, subtitle, backHref, backText) {
    return el('div', { class: 'page-head' }, [
      backHref ? el('a', { class: 'back-link', href: backHref }, ['←', ' ' + backText]) : null,
      el('h1', { text: title }),
      subtitle ? el('p', { text: subtitle }) : null,
    ]);
  }

  /* Appends handicap columns only where the league actually uses handicap,
     so a scratch league never sees a column of duplicates. */
  function withHandicap(columns, extra) {
    return model.scoring.useHandicap ? columns.concat(extra) : columns;
  }

  /* Wherever a team appears, so does its number — the league refers to
     teams by both, and the printed sheets always pair them. In markup the
     number is a small badge; in plain text (titles, pickers, chart labels,
     captions) it reads the way the sheet writes it: "8 – Bowlers Anonymous". */
  function teamText(team) {
    if (!team) return '';
    return team.number != null ? team.number + ' \u2013 ' + team.name : team.name;
  }

  function teamBadge(number) {
    return number == null ? null : el('span', { class: 'team-no' }, String(number));
  }

  function teamLink(team) {
    if (!team) return el('span', { class: 'muted', text: '\u2014' });
    return el('a', { href: '#/team/' + team.id }, numbered(team.number, team.name));
  }

  /* The number is glued to the first word of the name, so a narrow column
     can wrap the name but never strand the number on a line by itself. */
  function numbered(number, name) {
    var cut = name.indexOf(' ');
    var head = cut < 0 ? name : name.slice(0, cut);
    var tail = cut < 0 ? '' : name.slice(cut);
    return [el('span', { class: 'team-lead' }, [teamBadge(number), head]), tail];
  }

  /* The team line under a bowler's name. */
  function teamSub(name, number) {
    return [teamChip(name)].concat(numbered(number, name));
  }

  function teamChip(name) {
    return el('span', {
      class: 'team-chip', 'aria-hidden': 'true',
      style: 'background:' + Avatars.colorFor(name),
    });
  }

  function nameCell(href, name, sub, role) {
    return [
      href ? el('a', { href: href, text: name }) : el('span', { class: 'muted', text: name }),
      roleTag(role),
      sub ? el('span', { class: 'sub' }, sub) : null,
    ];
  }

  /* Placeholder lines get no link — there is no page behind them. */
  function bowlerCell(person, sub) {
    var href = person.placeholder ? null : '#/player/' + (person.id || person.playerId);
    return nameCell(href, person.name, sub, person.role);
  }

  /* Lines that are not an ordinary bowler's night. All three count toward the
     team total, which is why they need saying out loud. */
  var ROLES = {
    vacant: {
      label: 'vacant',
      note: 'An empty spot on the roster. The league scores it at a fixed number ' +
            'every game so the team still bowls a full line-up. It counts for the ' +
            'team but never reaches the bowlers leaderboard.',
    },
    absentee: {
      label: 'absent',
      note: 'A blind score for a bowler who missed the night: ten pins under ' +
            'their average, plus their handicap (rule 7). It counts for the ' +
            'team, and the league usually counts it in their average too, but ' +
            'it is not a game they bowled, so it is never one of their highs.',
    },
    substitute: {
      label: 'sub',
      note: 'Bowled in place of a missing team-mate \u2014 a league substitute, or ' +
            'a bowler from another roster filling in for the night. These are ' +
            'real games: they count for the team bowled for, and toward the ' +
            'bowler\u2019s own average.',
    },
  };

  var ROLE_ORDER = ['vacant', 'absentee', 'substitute'];

  function roleTag(role) {
    if (!role || !ROLES[role]) return null;
    return el('span', { class: 'role-tag role-' + role, title: ROLES[role].note },
              ROLES[role].label);
  }

  /* Spell out only the markers the table above actually used — hovering a tag
     is no help on a phone. */
  /* Points the engine did not work out from the scores — taken from the
     printed sheet instead — are marked, and the reason spelled out below. */
  function sheetMark(note) {
    return note ? el('span', { class: 'sheet-mark', title: note, 'aria-label': 'see note' }, '\u2020') : null;
  }

  function sheetNotes(notes) {
    var seen = [];
    notes.forEach(function (n) { if (n && seen.indexOf(n) === -1) seen.push(n); });
    if (!seen.length) return null;
    return el('div', { class: 'card-body' },
      el('p', { class: 'legend' }, seen.map(function (n) {
        return el('span', { class: 'legend-item' }, [el('span', { class: 'sheet-mark' }, '\u2020'), ' ' + n]);
      })));
  }

  function legendBody(rows) {
    var legend = roleLegend(rows);
    return legend ? el('div', { class: 'card-body' }, legend) : null;
  }

  function roleLegend(rows) {
    var seen = [];
    (rows || []).forEach(function (r) {
      if (r && r.role && ROLES[r.role] && seen.indexOf(r.role) === -1) seen.push(r.role);
    });
    if (!seen.length) return null;
    /* Always the same order, whatever order the table happened to be in. */
    seen.sort(function (a, b) { return ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b); });
    return el('p', { class: 'legend' }, seen.map(function (role) {
      return el('span', { class: 'legend-item' }, [roleTag(role), ROLES[role].note]);
    }));
  }

  function matches(player, query) {
    if (!query) return true;
    var q = query.toLowerCase().trim();
    /* A bare number means a team number. Matching it as text as well would
       turn "8" into team 8 and Team 18, whose name contains an 8. */
    if (/^\d+$/.test(q)) return player.teamNumber === Number(q);
    return player.name.toLowerCase().indexOf(q) > -1 ||
           (player.teamName || '').toLowerCase().indexOf(q) > -1;
  }

  function searchBox(placeholder, rerender) {
    var input = el('input', {
      type: 'search',
      id: 'search',
      placeholder: 'Type a name…',
      value: state.search,
      autocomplete: 'off',
      oninput: function (e) {
        state.search = e.target.value;
        rerender(true);
      },
    });
    return el('div', { class: 'card-body' }, el('div', { class: 'controls' }, [
      el('div', { class: 'control-field' }, [
        el('label', { for: 'search', text: placeholder }),
        input,
      ]),
    ]));
  }

  /* Re-focus the search field after a keystroke re-render, keeping the caret
     at the end so typing feels uninterrupted. */
  function restoreFocus(fromSearch) {
    if (!fromSearch) return;
    var input = document.getElementById('search');
    if (!input) return;
    var end = input.value.length;
    input.focus();
    input.setSelectionRange(end, end);
  }

  /* ---------- league overview ---------- */

  var MILESTONES = [220, 210, 200, 190, 180, 170];

  function overviewView() {
    document.title = 'Overview · ' + APP_NAME;
    var s = model.summary;

    if (!s.bowlers) {
      return draw([
        pageHead('League overview', leagueSubtitle()),
        tabs('overview'),
        el('section', { class: 'card' }, UI.empty('No scores recorded yet.')),
      ]);
    }

    var tiles = [
      UI.stat('Bowlers', UI.num(s.bowlers),
              "Everyone in the league with at least one recorded game. Vacant spots and absentee scores are not counted, since they are not people."),
      UI.stat('Teams', UI.num(s.teams),
              "How many teams are in the league this season."),
      UI.stat('Weeks bowled', UI.num(s.weeks) +
              (model.league.weeksInSeason ? ' / ' + model.league.weeksInSeason : ''),
              "Weeks completed out of the full season schedule."),
      UI.stat('League average', UI.avg(s.average),
              "Every pin knocked down by every bowler, divided by every game bowled."),
      UI.stat('Games bowled', UI.big(s.games),
              "The total number of individual games bowled across the league so far."),
      UI.stat('Pins toppled', UI.big(s.pins),
              "Every pin knocked down by every bowler this season, added up."),
      UI.stat('200+ bowlers', UI.num(countAtLeast(s.averages, 200)),
              "How many bowlers are carrying a season average of 200 or better."),
      UI.stat('Top average', UI.avg(s.topAverage.average),
              "The highest season average in the league right now."),
    ];

    /* How the league as a whole has scored, night by night. */
    var pace = Charts.line({
      points: s.byWeek.map(function (w) {
        return {
          label: 'Week ' + w.week,
          axis: String(w.week),
          value: w.average,
          caption: UI.big(w.pins) + ' pins over ' + w.games + ' games',
        };
      }),
      format: function (v) { return UI.avg(v); },
      reference: { value: s.average, label: 'season ' + UI.avg(s.average) },
      label: 'League scoring average by week',
    });

    var TEAM_PREVIEW = 12;
    var ranked = model.teams.slice()
      .sort(function (a, b) { return b.points - a.points || b.hdcpPins - a.hdcpPins; });
    var standings = (state.showAllTeams ? ranked : ranked.slice(0, TEAM_PREVIEW))
      .map(function (t) {
        return {
          label: teamText(t), value: t.points, display: UI.points(t.points),
          href: '#/team/' + t.id,
          title: teamText(t) + ': ' + plural(UI.points(t.points), 'point') + ', ' + record(t),
        };
      });
    var standingsCard = [cardBody(Charts.bars({ rows: standings, wideLabel: true }))];
    if (ranked.length > TEAM_PREVIEW) {
      standingsCard.push(expandToggle(state.showAllTeams, ranked.length, 'teams', function () {
        state.showAllTeams = !state.showAllTeams;
        overviewView();
      }));
    }

    var bookRows = vsBookRows(s.vsBook, state.showAllBook);
    var bookCard = [cardBody(Charts.diverging({ rows: bookRows }))];
    if (s.vsBook.length > bookRows.length || state.showAllBook) {
      bookCard.push(expandToggle(state.showAllBook, s.vsBook.length, 'bowlers', function () {
        state.showAllBook = !state.showAllBook;
        overviewView();
      }));
    }

    var milestoneRows = MILESTONES.map(function (threshold) {
      var count = countAtLeast(s.averages, threshold);
      return { name: threshold + '+', threshold: threshold, count: count, share: count / s.bowlers };
    });

    var milestones = UI.table({
      columns: [
        { key: 'threshold', label: 'Average', className: 'col-name', sortable: false,
          render: function (r) { return el('span', { class: 'pill', text: r.name }); } },
        { key: 'count', label: 'Bowlers', className: 'num-strong', sortable: false,
          render: function (r) { return UI.num(r.count); } },
        { key: 'share', label: 'Share of league', className: 'muted', sortable: false,
          render: function (r) { return Math.round(r.share * 100) + '%'; } },
      ],
      rows: milestoneRows, state: null, onSort: function () {},
    });

    var bests = [
      ['High game', s.highGame, false],
      ['High series', s.highSeries, false],
      ['Team game', s.highTeamGame, true],
      ['Team series', s.highTeamSeries, true],
      ['Team game (hdcp)', s.highTeamHdcpGame, true],
      ['Team series (hdcp)', s.highTeamHdcpSeries, true],
    ].filter(function (row) { return row[1]; });

    var highs = UI.table({
      columns: [
        { key: 'label', label: 'Record', className: 'col-name', sortable: false,
          render: function (r) { return r[0]; } },
        { key: 'value', label: 'Score', className: 'num-strong', sortable: false,
          render: function (r) { return UI.num(r[1].value); } },
        { key: 'who', label: 'Held by', className: 'col-tight', sortable: false,
          render: function (r) {
            if (r[2]) return teamLink(r[1].team);
            var holder = r[1].player;
            return el('a', { href: '#/player/' + holder.id, text: holder.name });
          } },
        { key: 'week', label: 'Wk', className: 'muted', sortable: false,
          render: function (r) { return String(r[1].week); } },
      ],
      rows: bests, state: null, onSort: function () {},
    });

    draw([
      masthead(),
      tabs('overview'),
      UI.statGrid(tiles),
      chartPair(
        UI.card('Scoring pace', 'League average each week', cardBody(pace),
              "How the league as a whole scored on each night, as pins per game across every bowler. The rule marks the season average, so you can see which weeks ran hot or cold."),
        UI.card('Standings',
                state.showAllTeams ? 'Points won so far'
                                   : 'Top ' + TEAM_PREVIEW + ' of ' + ranked.length,
                el('div', null, standingsCard),
              "Points won so far. Each match is worth four: one for each handicap game won, and one for total handicap pinfall.")
      ),
      rollOffCard(),
      UI.card('Average distribution', 'Bowlers in each 10-pin band',
              cardBody(Charts.bars({ rows: distributionRows(s.averages) })),
              "How many bowlers sit in each 10-pin band of season average. It shows the shape of the league - where most bowlers cluster and how long the tails run."),
      UI.card('Over and under book average',
              state.showAllBook ? 'Current average against book average'
                                : 'Furthest above and below book average',
              el('div', null, bookCard),
              "Each bowler's season average against the book average their handicap is set from. Blue is bowling above book, red below. Early in the season one good or bad night moves this a long way."),
      chartPair(
        UI.card('By game', 'Where the league scores its pins',
                slotTable(s.slots, s.average),
              "The league average for the first, second and third game of the night, against the overall average. Lanes tend to open up as the oil moves, so later games often score higher."),
        UI.card('Honour roll', 'Big scores so far', el('div', null, [
          el('div', { class: 'card-body' }, milestoneRow(s.milestones)),
          el('div', { class: 'card-body' }, el('p', { class: 'muted' }, [
            plural(s.handicapSwings.length, 'match') + ' of ' + s.matches.length +
            ' went to the team that was out-pinned on scratch.',
          ])),
        ]),
              "A running count of the big scores across the league, plus how often the handicap decided a match - that is, the winning team was out-pinned on scratch.")
      ),
      UI.card('Standings race',
              model.weeks.length < 2
                ? 'Every team\u2019s position each week \u00b7 hover to pick one out \u00b7 needs a few weeks to show movement'
                : 'Every team\u2019s position each week \u00b7 hover to pick one out',
              cardBody(Charts.race({
                of: model.teams.length,
                label: 'League position of every team by week',
                series: model.teams.map(function (t) {
                  return {
                    name: teamText(t),
                    caption: plural(UI.points(t.points), 'point'),
                    values: t.trend.map(function (x) {
                      return { week: x.week, rank: x.rank };
                    }),
                  };
                }),
              })),
              "Every team's position in the standings after each week. All teams are drawn the same; hover or tap a line to lift one out and name it. It needs several weeks before there is any movement to see."),
      laneCard(s),
      UI.card('Closest matches', 'Handicap pinfall between the two teams',
              closestMatches(s.matches),
              "The tightest results in the league, measured by the gap in total handicap pinfall between the two teams."),
      UI.card('Averages at a glance', 'Bowlers carrying each average or better', milestones,
              "How many bowlers are carrying each average or better, and what share of the league that is. The rows are cumulative, so everyone counted at 220+ is also counted at 210+."),
      UI.card('Season bests', 'Scratch unless marked', highs,
              "The highest single game and series of the season, for individuals and for teams. Scratch figures unless the row says handicap."),
    ]);
  }

  /* The landing page gets a face: the league's own banner, with how far
     through the season we are. */
  function masthead() {
    var name = model.league.name || APP_NAME;
    var total = model.league.weeksInSeason;
    var done = model.weeks.length;

    var meta = [];
    if (model.league.venue) meta.push(model.league.venue);
    if (model.league.night) meta.push(model.league.night);

    var progress = null;
    if (total && done) {
      progress = el('div', { class: 'season' }, [
        el('div', {
          class: 'season-bar',
          role: 'img',
          'aria-label': 'Week ' + done + ' of ' + total,
        }, el('span', { style: 'width:' + Math.min(100, done / total * 100) + '%' })),
        el('span', { class: 'season-text', text: 'Week ' + done + ' of ' + total }),
      ]);
    }

    return el('section', { class: 'banner banner-lg' }, [
      Avatars.banner(name),
      el('div', { class: 'banner-text' }, [
        el('h1', { text: name }),
        el('p', { text: meta.join(' · ') }),
        progress,
      ]),
    ]);
  }

  /* Two cards side by side once there is room for them. */
  function chartPair(a, b) {
    return el('div', { class: 'chart-pair' }, [a, b]);
  }

  /* A "show everything" toggle for a card that only lists the top slice. */
  function expandToggle(expanded, total, noun, onToggle) {
    return el('div', { class: 'card-body card-action' },
      el('button', { class: 'link-button', type: 'button', onclick: onToggle },
        expanded ? 'Show fewer' : 'Show all ' + total + ' ' + noun));
  }

  function cardBody(content) {
    return el('div', { class: 'card-body' }, content);
  }

  function distributionRows(averages) {
    var low = Math.floor(Math.min.apply(null, averages) / 10) * 10;
    var high = Math.floor(Math.max.apply(null, averages) / 10) * 10;
    var rows = [];
    for (var floor = high; floor >= low; floor -= 10) {
      (function (f) {
        var count = averages.filter(function (v) { return v >= f && v < f + 10; }).length;
        rows.push({
          label: f + '–' + (f + 9), value: count, display: count,
          title: plural(count, 'bowler') + ' averaging ' + f + '–' + (f + 9),
        });
      })(floor);
    }
    return rows;
  }

  /* Scoring by lane pair, as a difference from the league average. A bar
     anchored at zero would squash 162-202 into a near-flat block and hide the
     very thing the card is for. Omitted entirely until lanes are recorded. */
  function laneCard(s) {
    var pairs = (s.lanePairs || []).filter(function (p) { return p.average != null; });
    if (!pairs.length) return null;

    var rows = pairs.map(function (p) {
      var delta = p.average - s.average;
      return {
        label: 'Lanes ' + p.lanes,
        value: delta,
        display: signed(delta),
        title: 'Lanes ' + p.lanes + ': ' + UI.avg(p.average) + ' average over ' +
               plural(p.games, 'game') + ' in ' + plural(p.weeks, 'week'),
      };
    });

    /* The caveat retires itself once there is enough data to trust. */
    var weeks = pairs.reduce(function (max, p) { return Math.max(max, p.weeks); }, 0);
    var hint = weeks < 6
      ? 'vs league average · after ' + plural(weeks, 'week') +
        ' this still mostly reflects who bowled there'
      : 'vs league average, across every week bowled on that pair';

    return UI.card('Scoring by lane pair', hint, el('div', null, [
      cardBody(Charts.diverging({ rows: rows })),
      el('div', { class: 'card-body' }, el('p', { class: 'muted', text:
        plural(pairs[0].games, 'game') + ' behind each pair so far. Teams move ' +
        'around the house every week, so this measures the lanes only once they ' +
        'have all bowled on most of them.' })),
    ]),
              "How each pair of lanes has scored, as a difference from the league average. Because teams move around the house every week, this only starts to measure the lanes themselves once most teams have bowled on most pairs.");
  }

  /* The extremes are the story; the middle of the pack is not. */
  function vsBookRows(ranked, expanded) {
    var edge = Math.min(6, Math.floor(ranked.length / 2));
    var shown = expanded || !edge
      ? ranked
      : ranked.slice(0, edge).concat(ranked.slice(-edge));
    return shown.map(function (p) {
      return {
        label: p.name,
        value: p.vsBook,
        display: signed(p.vsBook, 1),
        href: '#/player/' + p.id,
        title: p.name + ': ' + UI.avg(p.average) + ' now, ' + p.entryAverage + ' book',
      };
    });
  }

  function closestMatches(matches) {
    /* A forfeit has no margin: nobody was bowled against. */
    matches = matches.filter(function (m) { return m.margin != null; });
    if (!matches.length) return UI.empty('No matches recorded yet.');
    var rows = matches.slice().sort(function (a, b) { return a.margin - b.margin; }).slice(0, 6);
    return UI.table({
      columns: [
        { key: 'margin', label: 'Margin', className: 'num-strong', sortable: false,
          render: function (r) { return UI.num(r.margin) + ' pins'; } },
        { key: 'winner', label: 'Winner', className: 'col-name link-cell', sortable: false,
          render: function (r) {
            return teamLink(r.homePoints >= r.awayPoints ? r.home : r.away);
          } },
        { key: 'loser', label: 'Opponent', className: 'col-tight', sortable: false,
          render: function (r) {
            return teamLink(r.homePoints >= r.awayPoints ? r.away : r.home);
          } },
        { key: 'week', label: 'Wk', className: 'muted', optional: true, sortable: false,
          render: function (r) { return String(r.week); } },
      ],
      rows: rows, state: null, onSort: function () {},
    });
  }

  function countAtLeast(averages, threshold) {
    return averages.filter(function (value) { return value >= threshold; }).length;
  }


  /* ---------- two bowlers, side by side ---------- */

  /* direction: 'high' means a bigger number wins, 'low' a smaller one, and
     null means the row is context rather than a contest. */
  function compareRows(a, b) {
    var rows = [
      ['Season average', 'high', function (p) { return p.average; }, UI.avg],
      ['League rank', 'low', function (p) { return p.trend.length ? p.trend[p.trend.length - 1].rank : null; },
        function (v) { return v == null ? '—' : '#' + v; }],
      ['vs book average', 'high', function (p) { return p.vsBook; }, function (v) { return signed(v); }],
      ['High game', 'high', function (p) { return p.highGame; }, UI.num],
      ['High series', 'high', function (p) { return p.highSeries; }, UI.num],
      ['Consistency', 'low', function (p) { return p.spread; },
        function (v) { return v == null ? '—' : '± ' + UI.avg(v); }],
      ['Recent form', 'high', function (p) { return p.recent ? p.recent.delta : null; },
        function (v) { return signed(v); }],
      ['Games bowled', null, function (p) { return p.games; }, UI.num],
      ['Total pins', null, function (p) { return p.pins; }, UI.big],
      ['Book average', null, function (p) { return p.entryAverage; }, UI.num],
    ];

    if (model.scoring.useHandicap) {
      rows.push(['Handicap', null, function (p) { return p.handicap; }, UI.num]);
      rows.push(['Hdcp average', 'high', function (p) { return p.handicapAverage; }, UI.avg]);
    }

    var games = gameCount();
    for (var g = 0; g < games; g++) {
      (function (i) {
        rows.push(['Game ' + (i + 1) + ' average', 'high',
          function (p) { return p.slots[i] ? p.slots[i].average : null; }, UI.avg]);
      })(g);
    }

    return rows.map(function (row) {
      var va = row[2](a);
      var vb = row[2](b);
      var winner = null;
      if (row[1] && va != null && vb != null && va !== vb) {
        var aWins = row[1] === 'high' ? va > vb : va < vb;
        winner = aWins ? 'a' : 'b';
      }
      return { label: row[0], a: va, b: vb, format: row[3], winner: winner };
    });
  }

  function compareView(idA, idB) {
    var pool = model.players.filter(function (p) {
      return !p.placeholder && p.games > 0;
    }).sort(function (x, y) { return x.name.localeCompare(y.name); });

    document.title = 'Compare · ' + APP_NAME;

    if (pool.length < 2) {
      return draw([
        pageHead('Compare bowlers', leagueSubtitle()),
        tabs('compare'),
        el('section', { class: 'card' }, UI.empty('Two bowlers with scores are needed to compare.')),
      ]);
    }

    /* Default to the top two averages, so the page shows something useful
       before anyone touches a picker. */
    var byAverage = pool.slice().sort(function (x, y) { return y.average - x.average; });
    var league = leagueBowler();

    function resolve(id, fallback) {
      if (id === LEAGUE_ID) return league;
      return model.playersById[id] || fallback;
    }

    var a = resolve(idA, byAverage[0]);
    var b = resolve(idB, byAverage[1]);
    /* Two copies of the same thing compares nothing, and the league against
       itself least of all. */
    if (a === b) b = a === byAverage[0] ? byAverage[1] : byAverage[0];

    function go(nextA, nextB) {
      location.hash = '#/compare/' + nextA.id + '/' + nextB.id;
    }

    function picker(side, selected, other) {
      var options = [el('option', {
        value: LEAGUE_ID,
        selected: selected.id === LEAGUE_ID,
      }, league.name + ' · ' + league.teamName)].concat(pool.map(function (p) {
        return el('option', {
          value: p.id,
          selected: p.id === selected.id,
        }, p.name + ' · ' + (p.teamNumber != null ? p.teamNumber + ' \u2013 ' : '') + p.teamName);
      }));

      return el('div', { class: 'control-field' }, [
        el('label', { for: 'cmp-' + side, text: side === 'a' ? 'Bowler' : 'Compared with' }),
        el('select', {
          id: 'cmp-' + side,
          onchange: function (e) {
            var picked = resolve(e.target.value, selected);
            /* Picking what the other side already holds swaps the two, rather
               than landing on a page comparing something with itself. */
            var mate = picked === other ? selected : other;
            if (side === 'a') go(picked, mate); else go(mate, picked);
          },
        }, options),
      ]);
    }

    var rows = compareRows(a, b);

    var table = UI.table({
      columns: [
        { key: 'label', label: 'Stat', className: 'col-name', sortable: false,
          render: function (r) { return r.label; } },
        { key: 'a', label: a.name, className: 'num-strong', sortable: false,
          render: function (r) {
            return el('span', { class: r.winner === 'a' ? 'compare-win' : null },
                      r.format(r.a));
          } },
        { key: 'b', label: b.name, className: 'num-strong', sortable: false,
          render: function (r) {
            return el('span', { class: r.winner === 'b' ? 'compare-win' : null },
                      r.format(r.b));
          } },
      ],
      rows: rows, state: null, onSort: function () {},
    });

    var wins = rows.reduce(function (acc, r) {
      if (r.winner) acc[r.winner]++;
      return acc;
    }, { a: 0, b: 0 });

    /* Two small charts rather than one overlaid: no second hue to introduce,
       and each reads on its own. */
    function weekChart(p) {
      return Charts.line({
        points: p.trend.map(function (t) {
          return {
            label: 'Week ' + t.week,
            axis: String(t.week),
            value: t.average,
            caption: t.caption ? t.caption
              : t.series != null ? UI.num(t.series) + ' series' : 'did not bowl',
          };
        }),
        format: function (v) { return UI.avg(v); },
        reference: { value: model.summary.average, label: 'league ' + UI.avg(model.summary.average) },
        label: p.name + ' average by week',
      });
    }

    draw([
      pageHead('Compare bowlers', leagueSubtitle()),
      tabs('compare'),
      el('section', { class: 'card' }, [
        el('div', { class: 'card-body' },
          el('div', { class: 'controls' }, [picker('a', a, b), picker('b', b, a)])),
        el('div', { class: 'card-body compare-heads' }, [
          compareHead(a, wins.a),
          el('span', { class: 'compare-vs', text: 'vs' }),
          compareHead(b, wins.b),
        ]),
      ]),
      UI.card('Side by side', 'The better figure in each row is highlighted',
              el('div', { class: 'compare-table' }, table),
              sideBySideNote(a, b)),
      chartPair(
        UI.card(a.name, 'Average by week', cardBody(weekChart(a)), weekChartNote(a)),
        UI.card(b.name, 'Average by week', cardBody(weekChart(b)), weekChartNote(b))
      ),
    ]);
  }

  function sideBySideNote(a, b) {
    var note = 'Every comparable figure for the two, side by side. Rows where ' +
               'one is simply ahead are highlighted; rows like games bowled or ' +
               'handicap are context, not a contest, so neither side is marked.';
    if (a.synthetic || b.synthetic) {
      note += ' In the league column every figure is the typical bowler\u2019s: ' +
              'the average of everyone\u2019s best game, not the best game anybody ' +
              'has bowled. Season average and the per-game averages are the ' +
              'league\u2019s own, across every game bowled.';
    }
    return note;
  }

  function weekChartNote(person) {
    if (person.synthetic) {
      return 'How the league as a whole scored each night, as pins per game ' +
             'across every bowler. The rule marks the season average.';
    }
    return 'How ' + person.name + '\u2019s season average has moved, against ' +
           'the league average.';
  }

  function compareHead(person, wins) {
    var inner = [
      Avatars.player(person.name),
      el('span', { class: 'compare-name' }, [
        el('strong', { text: person.name }),
        el('small', null, person.synthetic ? person.teamName
                           : [teamBadge(person.teamNumber), person.teamName]),
        el('span', { class: 'pill', text: wins + ' ahead' }),
      ]),
    ];
    /* The league has no page to open. */
    return person.synthetic
      ? el('div', { class: 'compare-head is-league' }, inner)
      : el('a', { class: 'compare-head', href: '#/player/' + person.id }, inner);
  }

  /* ---------- individual leaderboard ---------- */

  var MIN_GAMES = 9;
  var MIN_GAMES_KEY = 'bowling-hide-few-games';
  try { state.hideFewGames = localStorage.getItem(MIN_GAMES_KEY) === '1'; } catch (e) { /* private mode: it just will not be remembered */ }

  /* "Hide bowlers with fewer than 9 games", remembered between visits. */
  function fewGamesToggle(hidden, rerender) {
    var box = el('input', {
      type: 'checkbox', id: 'hide-few-games',
      onchange: function () {
        state.hideFewGames = box.checked;
        try { localStorage.setItem(MIN_GAMES_KEY, box.checked ? '1' : '0'); } catch (e) { /* not remembered */ }
        rerender(false);
      },
    });
    box.checked = state.hideFewGames;
    return el('div', { class: 'card-body min-games' }, el('label', { for: 'hide-few-games' }, [
      box,
      el('span', null, [
        'Hide bowlers with fewer than ' + MIN_GAMES + ' games',
        state.hideFewGames && hidden ? el('small', { class: 'sub', text: ' (' + hidden + ' hidden)' }) : null,
      ]),
    ]));
  }

  function playersView() {
    function render(fromSearch) {
      var everyone = model.players.filter(function (p) {
        return p.games > 0 && !p.placeholder && matches(p, state.search);
      });
      var rows = state.hideFewGames ? everyone.filter(function (p) { return p.games >= MIN_GAMES; }) : everyone;

      var columns = [
        { key: 'rank', label: '#', className: 'col-rank', sortable: false,
          render: function (row, i) { return rankMark(i); } },
        { key: 'name', label: 'Bowler', className: 'col-name', defaultDir: 'asc',
          value: function (r) { return r.name; },
          render: function (r) {
            return bowlerCell(r, teamSub(r.teamName, r.teamNumber));
          } },
        { key: 'average', label: 'Avg', className: 'num-strong',
          value: function (r) { return r.average; },
          render: function (r) { return UI.avg(r.average); } },
        { key: 'games', label: 'Gms', className: 'muted',
          value: function (r) { return r.games; },
          render: function (r) { return UI.num(r.games); } },
        { key: 'highGame', label: 'High',
          value: function (r) { return r.highGame; },
          render: function (r) { return UI.num(r.highGame); } },
        { key: 'highSeries', label: 'High Ser', optional: true,
          value: function (r) { return r.highSeries; },
          render: function (r) { return UI.num(r.highSeries); } },
        { key: 'pins', label: 'Pins', className: 'muted', optional: true,
          value: function (r) { return r.pins; },
          render: function (r) { return UI.num(r.pins); } },
        { key: 'spread', label: '+/-', className: 'muted', optional: true,
          defaultDir: 'asc',
          value: function (r) { return r.spread; },
          render: function (r) { return UI.avg(r.spread); } },
      ];

      columns = withHandicap(columns, [
        { key: 'handicap', label: 'Hdcp', className: 'muted', optional: true,
          value: function (r) { return r.handicap; },
          render: function (r) { return UI.num(r.handicap); } },
        { key: 'handicapAverage', label: 'Hdcp Avg', className: 'muted', optional: true,
          value: function (r) { return r.handicapAverage; },
          render: function (r) { return UI.avg(r.handicapAverage); } },
      ]);

      var body = rows.length
        ? UI.table({ columns: columns, rows: rows, state: state.players, onSort: render })
        : UI.empty(state.search ? 'No bowler matches “' + state.search + '”.' : 'No scores recorded yet.');
      body = el('div', null, [body, legendBody(rows)]);

      draw([
        pageHead('Leaderboard', leagueSubtitle()),
        tabs('players'),
        sampleNotice(),
        UI.card('Individual standings', 'Tap a column to sort',
                el('div', null, [searchBox('Find a bowler or team', render), fewGamesToggle(everyone.length - rows.length, render), body]),
                "Every bowler in the league with a recorded score, or only those with " + MIN_GAMES + " games or more when that box is ticked (the # column then ranks just those). Tap any column to sort by it, tap again to reverse, and tap a name for that bowler's own page. +/- is how far a typical game sits from their average, so a low number is a steady bowler."),
      ]);
      restoreFocus(fromSearch);
    }

    document.title = 'Leaderboard · ' + APP_NAME;
    render(false);
  }

  /* ---------- the league as a bowler ---------- */

  /* "Am I above or below the league?" is the question people actually ask, so
     the comparison needs something on the other side of it. This builds the
     league into the same shape as a bowler: the scoring average and per-slot
     averages come from the league totals, and the rest is the mean across
     every real bowler — the typical bowler's best game, not the best game
     anybody has bowled, which nobody could beat. */
  var LEAGUE_ID = 'league';
  var leagueCache = null;

  function mean(list, pick) {
    var total = 0;
    var count = 0;
    list.forEach(function (item) {
      var v = pick(item);
      if (v == null || !isFinite(v)) return;
      total += v;
      count++;
    });
    return count ? total / count : null;
  }

  function leagueBowler() {
    if (leagueCache) return leagueCache;
    var s = model.summary;
    var real = model.players.filter(function (p) {
      return !p.placeholder && p.games > 0;
    });

    leagueCache = {
      id: LEAGUE_ID,
      synthetic: true,
      name: 'League average',
      teamName: plural(real.length, 'bowler'),
      average: s.average,
      vsBook: mean(real, function (p) { return p.vsBook; }),
      highGame: mean(real, function (p) { return p.highGame; }),
      highSeries: mean(real, function (p) { return p.highSeries; }),
      spread: mean(real, function (p) { return p.spread; }),
      recent: { delta: mean(real, function (p) { return p.recent ? p.recent.delta : null; }) },
      games: mean(real, function (p) { return p.games; }),
      pins: mean(real, function (p) { return p.pins; }),
      entryAverage: mean(real, function (p) { return p.entryAverage; }),
      handicap: mean(real, function (p) { return p.handicap; }),
      handicapAverage: mean(real, function (p) { return p.handicapAverage; }),
      slots: (s.slots || []).map(function (slot) {
        return { game: slot.game, average: slot.average, games: slot.games };
      }),
      /* No rank: the league is not in its own standings. */
      trend: (s.byWeek || []).map(function (w) {
        return {
          week: w.week,
          average: w.average,
          caption: UI.big(w.pins) + ' pins over ' + w.games + ' games',
        };
      }),
    };
    return leagueCache;
  }

  /* ---------- the split season ---------- */

  /* Rules 1 and 2: two 16-week halves, each with its own position round, and
     the top four of each half go to the roll-off. Which means from week 17
     "the standings" is two tables, and a team that wins the first half has
     already banked its place. */
  function rollOffCard() {
    var halves = model.halves || [];
    var live = halves.filter(function (h) { return h.started; });
    if (!live.length || !halves[0].qualifiers) return null;

    var seats = halves[0].qualifiers;
    var rows = live.map(function (half) {
      var head = el('div', { class: 'half-head' }, [
        el('strong', { text: half.name }),
        el('span', { class: 'muted', text: halfProgress(half) }),
      ]);
      var table = UI.table({
        columns: [
          { key: 'rank', label: '#', className: 'col-rank', sortable: false,
            render: function (r) { return String(r.rank); } },
          { key: 'team', label: 'Team', className: 'col-name', sortable: false,
            render: function (r) {
              return [
                teamLink(r.team),
                r.qualifies
                  ? el('span', { class: 'seat', title: 'In a roll-off place' }, 'in')
                  : null,
              ];
            } },
          { key: 'record', label: 'W-L', className: 'muted', optional: true, sortable: false,
            render: function (r) { return r.wins + '-' + r.losses + (r.ties ? '-' + r.ties : ''); } },
          { key: 'points', label: 'Pts', className: 'num-strong', sortable: false,
            render: function (r) { return UI.points(r.points); } },
        ],
        rows: half.standings,
        limit: seats + 2,
        rowClass: function (r) { return r.qualifies ? 'qualifies' : null; },
      });
      return el('div', { class: 'half' }, [head, table]);
    });

    return UI.card('Roll-off picture',
                   'Top ' + seats + ' of each half qualify',
                   el('div', { class: 'halves' }, rows),
                   'The season is bowled in two halves. The top ' + seats +
                   ' teams from each half go to the ' + (seats * 2) +
                   '-team roll-off, so winning the first half banks a place ' +
                   'whatever happens after Christmas. Teams just outside are ' +
                   'shown too, marked by where they would finish today.');
  }

  /* Season / first half / second half, once there is a difference to see. */
  function scopePicker(splits, splittable, rerender) {
    if (!splittable) return null;
    var choices = [{ key: 'season', label: 'Whole season' }].concat(
      splits.map(function (h) { return { key: String(h.number), label: h.name }; }));

    return el('div', { class: 'card-body' },
      el('div', { class: 'scope', role: 'group', 'aria-label': 'Which stretch of the season' },
        choices.map(function (c) {
          var on = state.teamScope === c.key;
          return el('button', {
            type: 'button',
            class: 'scope-btn' + (on ? ' is-on' : ''),
            'aria-pressed': on ? 'true' : 'false',
            onclick: function () { state.teamScope = c.key; rerender(); },
          }, c.label);
        })));
  }

  function halfProgress(half) {
    var span = half.to - half.from + 1;
    if (half.complete) return 'complete';
    if (!half.started) return 'not started yet';
    return 'week ' + half.weeksBowled + ' of ' + span;
  }

  /* ---------- league rules ---------- */

  /* The printed sheet, on a phone. Everything comes from data/rules.js so a
     rule change never means touching this file. */
  function rulesView() {
    document.title = 'Rules \u00b7 ' + APP_NAME;
    var doc = window.LEAGUE_RULES;

    if (!doc || !doc.rules || !doc.rules.length) {
      return draw([
        pageHead('League rules', leagueSubtitle()),
        tabs('rules'),
        el('section', { class: 'card' },
           UI.empty('Could not load data/rules.js \u2014 check that the file is present.')),
      ]);
    }

    var officers = (doc.officers || []).length
      ? UI.card('Officers', 'Who to ask',
          el('div', { class: 'card-body' },
             el('ul', { class: 'officers' }, doc.officers.map(function (o) {
               return el('li', null, [
                 el('span', { class: 'officer-role', text: o.role }),
                 el('strong', { text: o.name }),
               ]);
             }))),
          'The people who run the league. Postponements go to the president; fees and roster changes go to the secretary.')
      : null;

    var list = el('ol', { class: 'rules' }, doc.rules.map(function (rule) {
      var body = [];
      var text = rule.text instanceof Array ? rule.text : [rule.text];
      text.forEach(function (part) {
        if (part instanceof Array) {
          body.push(el('ol', { class: 'rule-sub' }, part.map(function (item) {
            return el('li', { text: item });
          })));
        } else {
          body.push(el('p', { text: part }));
        }
      });
      return el('li', { class: 'rule', id: 'rule-' + rule.number }, [
        el('div', { class: 'rule-head' }, [
          el('span', { class: 'rule-number', text: String(rule.number) }),
          rule.heading ? el('h3', { text: rule.heading }) : null,
        ]),
        el('div', { class: 'rule-body' }, body),
      ]);
    }));

    draw([
      pageHead('League rules', doc.title || leagueSubtitle()),
      tabs('rules'),
      sampleNotice(),
      officers,
      UI.card('The rules', plural(doc.rules.length, 'rule'),
              el('div', { class: 'card-body' }, list),
              doc.source || 'The league rules as printed.'),
    ]);
  }

  /* ---------- one week's results ---------- */

  /* The whole night on one page: every match, who won which game, and every
     line bowled. Reachable as #/week for the latest or #/week/3 for a
     particular one. */
  function weekView(requested) {
    document.title = 'Weekly results · ' + APP_NAME;

    var numbers = model.weeks.map(function (w) { return w.number; });
    if (!numbers.length) {
      return draw([
        pageHead('Weekly results', leagueSubtitle()),
        tabs('week'),
        sampleNotice(),
        el('section', { class: 'card' },
           UI.empty('Results appear here once a week has been scored.')),
      ]);
    }

    var number = Number(requested);
    if (numbers.indexOf(number) === -1) number = numbers[numbers.length - 1];
    var week = model.weeks.filter(function (w) { return w.number === number; })[0];
    var games = gameCount();
    var played = model.matches.filter(function (m) { return m.week === number; });

    /* Every line bowled that night, vacancies and blinds included — they are
       part of how the team totals came out. Taken from each team's night
       rather than each bowler's season, so a substitute is listed under the
       team they bowled for, and a blind appears at all. */
    var lines = [];
    model.teams.forEach(function (t) {
      t.weeks.forEach(function (w) {
        if (w.number !== number) return;
        w.lines.forEach(function (l) {
          lines.push({
            id: l.playerId, name: l.name, role: l.role,
            placeholder: l.placeholder, blind: l.blind, bowlers: l.bowlers || 1,
            teamId: t.id, teamName: t.name, teamNumber: t.number, handicap: l.handicap,
            games: l.games, series: l.series,
            average: l.series / l.games.length, hdcpSeries: l.hdcpSeries,
          });
        });
      });
    });

    /* A vacancy or a blind is nobody's real game. */
    var real = lines.filter(function (l) { return !l.placeholder && !l.blind; });
    var pins = lines.reduce(function (t, l) { return t + l.series; }, 0);
    var gamesBowled = lines.reduce(function (t, l) { return t + l.games.length * (l.bowlers || 1); }, 0);
    var bestGame = topBy(real, function (l) { return Math.max.apply(null, l.games); });
    var bestSeries = topBy(real, function (l) { return l.series; });

    function render() {
      /* Two rows per match, kept adjacent, so a scoreboard reads down the
         page the way it does on the sheet. */
      var board = [];
      played.forEach(function (match, i) {
        board.push(side(match, match.home, match.homeWeek, true, i));
        board.push(side(match, match.away, match.awayWeek, false, i));
      });

      var boardColumns = [
        { key: 'lanes', label: 'Lanes', className: 'col-tight muted',
          optional: true, sortable: false,
          render: function (r) {
            if (!r.first) return '';
            return r.lanes || el('span', { class: 'muted', text: '—' });
          } },
        { key: 'team', label: 'Team', className: 'col-name', sortable: false,
          render: function (r) {
            /* Lanes are the first column to go on a phone, so the second row
               of each pair says who it is playing. */
            return [r.first ? null : el('span', { class: 'vs-mark', text: 'vs' })]
              .concat(teamLink(r.team));
          } },
      ];

      for (var g = 0; g < games; g++) {
        (function (idx) {
          /* Each game with handicap added, like the printed sheet's "HDCP -1-"
             columns. Game points are decided on these, so the highlighted
             winner is always the bigger number — with scratch here a lower
             score could be marked the winner, which read as a mistake. */
          boardColumns.push({ key: 'g' + idx, label: 'Hdcp G' + (idx + 1),
            optional: true, sortable: false,
            render: function (r) {
              var mine = r.week.hdcpGameTotals[idx];
              if (mine == null) return el('span', { class: 'muted', text: '—' });
              var theirs = r.opponent ? r.opponent.hdcpGameTotals[idx] : null;
              return best(theirs != null && mine > theirs, UI.num(mine));
            } });
        })(g);
      }

      boardColumns.push(
        { key: 'series', label: 'Scratch', sortable: false,
          render: function (r) { return UI.num(r.week.series); } },
        { key: 'handicap', label: 'Hdcp', className: 'muted',
          optional: true, sortable: false,
          render: function (r) { return UI.num(r.week.handicap * games); } },
        { key: 'total', label: 'Total', className: 'num-strong', sortable: false,
          render: function (r) { return UI.num(r.week.hdcpSeries); } },
        { key: 'points', label: 'Pts', sortable: false,
          render: function (r) {
            if (r.week.points == null) return el('span', { class: 'muted', text: '—' });
            return [UI.points(r.week.points), sheetMark(r.week.note)];
          } },
        { key: 'result', label: 'Res', sortable: false,
          render: function (r) {
            if (!r.week.result) return el('span', { class: 'muted', text: '—' });
            return el('span', { class: 'result-' + r.week.result, text: r.week.result });
          } }
      );

      var scoreboard = board.length
        ? UI.table({
            columns: boardColumns, rows: board,
            rowClass: function (r) {
              return [r.first ? 'match-start' : null,
                      r.week.result === 'W' ? 'match-won' : null].filter(Boolean).join(' ');
            },
          })
        : UI.empty('No matches were recorded for week ' + number + '.');
      scoreboard = el('div', null, [scoreboard,
        sheetNotes(played.map(function (m) { return m.note; }))]);

      var lineColumns = [
        { key: 'rank', label: '#', className: 'col-rank', sortable: false,
          render: function (row, i) { return rankMark(i); } },
        { key: 'name', label: 'Bowler', className: 'col-name', defaultDir: 'asc',
          value: function (r) { return r.name; },
          render: function (r) {
            return bowlerCell(r, teamSub(r.teamName, r.teamNumber));
          } },
      ];

      for (var s = 0; s < games; s++) {
        (function (idx) {
          lineColumns.push({ key: 'lg' + idx, label: 'G' + (idx + 1), optional: true,
            value: function (r) { return r.games[idx]; },
            render: function (r) {
              var value = r.games[idx];
              if (value == null) return el('span', { class: 'muted', text: '—' });
              return best(!r.placeholder && !r.blind && value === bestGame.value, UI.num(value));
            } });
        })(s);
      }

      lineColumns.push(
        { key: 'series', label: 'Series', className: 'num-strong',
          value: function (r) { return r.series; },
          render: function (r) {
            return best(!r.placeholder && !r.blind && r.series === bestSeries.value, UI.num(r.series));
          } },
        { key: 'average', label: 'Avg', className: 'muted', optional: true,
          value: function (r) { return r.average; },
          render: function (r) { return UI.avg(r.average); } }
      );

      lineColumns = withHandicap(lineColumns, [
        { key: 'hdcpSeries', label: 'Hdcp Ser', className: 'muted', optional: true,
          value: function (r) { return r.hdcpSeries; },
          render: function (r) { return UI.num(r.hdcpSeries); } },
      ]);

      var showAll = state.showAllWeekLines;
      var lineTable = el('div', null, [
        UI.table({ columns: lineColumns, rows: lines, state: state.weekLines,
                   onSort: render, limit: showAll ? null : 10 }),
        legendBody(lines),
        lines.length > 10
          ? expandToggle(showAll, lines.length, 'lines', function () {
              state.showAllWeekLines = !showAll;
              render();
            })
          : null,
      ]);

      draw([
        pageHead('Week ' + number + ' results',
                 week.date ? UI.longDate(week.date) : leagueSubtitle()),
        tabs('week'),
        sampleNotice(),
        numbers.length > 1 ? weekPicker(numbers, number) : null,
        week.teamTotals && week.teamTotals.length
          ? UI.card(null, null, el('div', { class: 'card-body sh-stack' }, [
            el('p', null, [el('strong', { text: 'Totals only. ' }),
              'The sheet for this night was not to hand, so there are no game scores for it. The scoreboard shows each team\u2019s totals and points, worked out from the next sheet\u2019s standings' +
              (lines.length ? ', and the lines below are only the ones known first hand.' : '.')]),
          ]))
          : null,
        week.teamTotals && week.teamTotals.length
          ? UI.statGrid([UI.stat('Matches', UI.num(played.length), 'How many head-to-head matches were bowled this week.')])
          : UI.statGrid([
          UI.stat('Matches', UI.num(played.length),
                  'How many head-to-head matches were bowled this week.'),
          UI.stat('Bowlers', UI.num(real.length),
                  'Real bowlers who put a score up this week. Vacancies and blind scores are left out.'),
          UI.stat('Games', UI.num(gamesBowled),
                  'Every game bowled this week, counting vacancies and blind scores, because those went into the team totals.'),
          UI.stat('Pins', UI.big(pins),
                  'Total scratch pinfall for the whole league this week, before handicap.'),
          UI.stat('Scoring average', UI.avg(gamesBowled ? pins / gamesBowled : null),
                  "The league's scratch average per game this week — the number to compare one week against another."),
          statWithName('Highest game', bestGame),
          statWithName('Highest series', bestSeries),
        ]),
        UI.card('Scoreboard', 'Games with handicap, as points are decided', scoreboard,
                'Every match this week, two rows per match. The game columns include handicap, because that is what each game point is decided on, and the winner of each game is highlighted. Scratch is the series before handicap, Hdcp is the handicap added over the night, and Total is the handicap series that decides the fourth point.'),
        UI.card("Every line bowled", 'Tap a column to sort', lineTable,
                'Every score bowled this week, best series first. Tap a name for that bowler’s page, or a column to sort by it.'),
      ]);
    }

    render();
  }

  /* One side of a match, carrying the other side so a won game can be marked. */
  function side(match, team, weekEntry, first, pair) {
    return {
      id: team.id, name: team.name, team: team, week: weekEntry, first: first, pair: pair,
      lanes: match.lanes,
      opponent: first ? match.awayWeek : match.homeWeek,
    };
  }

  function topBy(rows, pick) {
    var bestRow = null;
    var bestValue = null;
    rows.forEach(function (row) {
      var value = pick(row);
      if (bestValue == null || value > bestValue) { bestValue = value; bestRow = row; }
    });
    return { value: bestValue, row: bestRow };
  }

  /* A number is only half the story when somebody bowled it. */
  function statWithName(label, top) {
    var value = [el('span', null, top.value == null ? '—' : UI.num(top.value))];
    if (top.row) value.push(el('span', { class: 'stat-sub', text: top.row.name }));
    return UI.stat(label, value,
                   label === 'Highest game'
                     ? 'The single best game anybody bowled this week, scratch.'
                     : 'The best three-game scratch series anybody bowled this week.');
  }

  function weekPicker(numbers, current) {
    var at = numbers.indexOf(current);
    var prev = at > 0 ? numbers[at - 1] : null;
    var next = at < numbers.length - 1 ? numbers[at + 1] : null;

    return el('div', { class: 'card week-picker' }, el('div', { class: 'card-body' },
      el('div', { class: 'week-nav' }, [
        el('a', {
          class: 'week-step' + (prev == null ? ' is-off' : ''),
          href: prev == null ? null : '#/week/' + prev,
          'aria-disabled': prev == null ? 'true' : null,
        }, '← Week ' + (prev == null ? '' : prev)),
        el('div', { class: 'control-field' }, [
          el('label', { for: 'week-jump', text: 'Week' }),
          el('select', {
            id: 'week-jump',
            onchange: function (e) { location.hash = '#/week/' + e.target.value; },
          }, model.weeks.map(function (w) {
            return el('option', { value: w.number, selected: w.number === current },
                      'Week ' + w.number + (w.date ? ' · ' + UI.shortDate(w.date) : ''));
          })),
        ]),
        el('a', {
          class: 'week-step' + (next == null ? ' is-off' : ''),
          href: next == null ? null : '#/week/' + next,
          'aria-disabled': next == null ? 'true' : null,
        }, 'Week ' + (next == null ? '' : next) + ' →'),
      ])));
  }

  /* ---------- team leaderboard ---------- */

  function teamsView() {
    /* Only worth offering once both halves have games in them: while the
       first half is running it IS the season, and the control would be a
       switch between two identical tables. */
    var splits = (model.halves || []).filter(function (h) { return h.started; });
    var splittable = splits.length > 1;
    if (!splittable) state.teamScope = 'season';

    function render(fromSearch) {
      var query = state.search.toLowerCase();
      var scope = splittable ? state.teamScope : 'season';
      var half = scope === 'season' ? null
        : splits.filter(function (h) { return String(h.number) === scope; })[0];

      var rows = model.teams.filter(function (t) {
        if (/^\d+$/.test(query.trim())) return t.number === Number(query.trim());
        return !query || t.name.toLowerCase().indexOf(query) > -1;
      });

      /* Within a half the team's season totals are the wrong numbers, so the
         rows carry that half's points and record instead. */
      if (half) {
        var byTeam = {};
        half.standings.forEach(function (r) { byTeam[r.team.id] = r; });
        rows = rows.map(function (t) {
          var r = byTeam[t.id] || { points: 0, wins: 0, losses: 0, ties: 0, weeks: 0 };
          return Object.assign(Object.create(t), {
            points: r.points, wins: r.wins, losses: r.losses, ties: r.ties, tiePins: r.hdcpPins || 0,
          });
        });
      }

      var columns = [
        { key: 'rank', label: '#', className: 'col-rank', sortable: false,
          render: function (row, i) { return rankMark(i); } },
        { key: 'name', label: 'Team', className: 'col-name col-team', defaultDir: 'asc',
          value: function (r) { return r.name; },
          render: function (r) {
            /* The W-L column is hidden on phones, so carry the record here. */
            var sub = r.weeks.length ? record(r) + ' · ' : '';
            return [teamChip(r.name)].concat(
              [teamLink(r), el('span', { class: 'sub' }, sub + plural(r.players.length, 'bowler'))]);
          } },
        { key: 'points', label: 'Pts', className: 'num-strong',
          value: function (r) { return r.points; },
          render: function (r) { return UI.points(r.points); } },
        { key: 'record', label: 'W-L', className: 'muted', optional: true,
          value: function (r) { return r.wins - r.losses; },
          render: function (r) { return record(r); } },
        { key: 'average', label: 'Team Avg',
          value: function (r) { return r.average; },
          render: function (r) { return UI.avg(r.average); } },
        { key: 'highGame', label: 'High', optional: true,
          value: function (r) { return r.highGame; },
          render: function (r) { return UI.num(r.highGame); } },
        { key: 'highSeries', label: 'High Ser', optional: true,
          value: function (r) { return r.highSeries; },
          render: function (r) { return UI.num(r.highSeries); } },
        { key: 'pins', label: 'Pins', className: 'muted', optional: true,
          value: function (r) { return r.pins; },
          render: function (r) { return UI.num(r.pins); } },
        { key: 'spread', label: '+/-', className: 'muted', optional: true,
          defaultDir: 'asc',
          value: function (r) { return r.spread; },
          render: function (r) { return UI.avg(r.spread); } },
      ];

      columns = withHandicap(columns, [
        { key: 'hdcpAverage', label: 'Hdcp Avg', className: 'muted', optional: true,
          value: function (r) { return r.hdcpAverage; },
          render: function (r) { return UI.avg(r.hdcpAverage); } },
        { key: 'highHdcpSeries', label: 'Hdcp Ser', className: 'muted', optional: true,
          value: function (r) { return r.highHdcpSeries; },
          render: function (r) { return UI.num(r.highHdcpSeries); } },
        { key: 'hdcpPins', label: 'Hdcp Pins', className: 'muted', optional: true,
          value: function (r) { return r.hdcpPins; },
          render: function (r) { return UI.num(r.hdcpPins); } },
      ]);

      var body = rows.length
        ? UI.table({
          columns: columns, rows: rows, state: state.teams, onSort: render,
          /* Teams level on points are placed on pins plus handicap, as the sheet does. */
          tieBreak: state.teams.key === 'points'
            ? function (a, b) { return (b.tiePins != null ? b.tiePins : b.hdcpPins) - (a.tiePins != null ? a.tiePins : a.hdcpPins); }
            : null,
        })
        : UI.empty(state.search ? 'No team matches “' + state.search + '”.' : 'No teams yet.');

      draw([
        pageHead('Leaderboard', leagueSubtitle()),
        tabs('teams'),
        sampleNotice(),
        UI.card('Team standings', 'Scratch unless marked Hdcp',
                el('div', null, [scopePicker(splits, splittable, render),
                                 searchBox('Find a team', render), body]),
                "Every team in the league. Tap any column to sort by it and tap a name for that team's page. Team Avg is the average team game with all bowlers combined, not a per-bowler figure."),
      ]);
      restoreFocus(fromSearch);
    }

    document.title = 'Team standings · ' + APP_NAME;
    render(false);
  }

  /* ---------- team drill-down ---------- */

  function teamView(teamId) {
    var team = model.teamsById[teamId];
    if (!team) return notFound('That team is not in the league.');

    document.title = teamText(team) + ' · ' + APP_NAME;

    var games = gameCount();

    var standing = team.trend.length ? team.trend[team.trend.length - 1] : null;
    var tightest = team.weeks.filter(function (w) { return w.margin != null; })
      .sort(function (a, b) { return Math.abs(a.margin) - Math.abs(b.margin); })[0];
    var summary = UI.statGrid([
      UI.stat('Points', UI.points(team.points),
              "Points won so far. Each match is worth four: one for each handicap game won, and one for total handicap pinfall."),
      UI.stat('Record', record(team),
              "Matches won and lost, and tied if there are any. A match is tied when the points split evenly."),
      UI.stat('League position', standing ? '#' + standing.rank : '—',
              "Where this team currently sits in the standings, out of every team in the league."),
      UI.stat('Team game avg', UI.avg(team.average),
              "The average single game for the whole team with all bowlers added together, before handicap."),
      UI.stat('High game', UI.num(team.highGame),
              "The team's best single game with all bowlers added together, before handicap."),
      UI.stat('High series', UI.num(team.highSeries),
              "The team's best three-game total with all bowlers added together, before handicap."),
      UI.stat('High series (hdcp)', UI.num(team.highHdcpSeries),
              "The team's best three-game total once each bowler's handicap is added. This is the figure match points are decided on."),
      UI.stat('Closest margin', tightest ? signed(tightest.margin, 0) + ' pins' : '—',
              "The tightest result this team has had, as the gap in handicap pinfall against the opponent. A minus means they lost by that much."),
      UI.stat('Season pace', team.pace == null ? '—' : UI.num(team.pace) + ' pts',
              "Points this team would finish on if they carried on at their current rate for the whole season."),
      UI.stat('Opponents faced', UI.avg(team.opponentAverage),
              "The average team game of every opponent this team has played - a measure of how hard the schedule has been."),
      UI.stat('Hdcp game avg', UI.avg(team.hdcpAverage),
              "The average single game for the whole team once every bowler's handicap is added."),
      UI.stat('Total pins', UI.big(team.pins),
              "Every pin this team has knocked down this season, before handicap."),
    ]);

    /* A forfeit is a night nobody bowled, not a series of 0, so it is left off the chart and the average. */
    var bowledWeeks = team.weeks.filter(function (w) { return !w.forfeit || w.gameTotals.length; });
    var hdcpAverage = bowledWeeks.length
      ? bowledWeeks.reduce(function (a, w) { return a + w.hdcpSeries; }, 0) / bowledWeeks.length
      : null;

    var seriesChart = Charts.line({
      points: bowledWeeks.map(function (w) {
        return {
          label: 'Week ' + w.number,
          axis: String(w.number),
          value: w.hdcpSeries,
          caption: UI.num(w.series) + ' scratch' +
                   (w.opponentId ? ' vs ' + teamText(model.teamsById[w.opponentId]) : '') +
                   (w.points != null ? ' · ' + UI.points(w.points) + ' pts' : ''),
        };
      }),
      reference: hdcpAverage ? { value: hdcpAverage, label: 'avg ' + UI.num(hdcpAverage) } : null,
      label: 'Handicap series by week',
    });

    var positionChart = Charts.line({
      points: team.trend.map(function (t) {
        return {
          label: 'Week ' + t.week,
          axis: String(t.week),
          value: t.rank,
          caption: plural(UI.points(t.points), 'point') + ' of ' + t.of + ' teams',
        };
      }),
      domain: [1, team.trend.length ? team.trend[0].of : model.teams.length],
      invert: true,
      integerTicks: true,
      format: function (v) { return '#' + Math.round(v); },
      formatAxis: function (v) { return '#' + Math.round(v); },
      label: 'League position by week',
    });

    /* Share of the team's pins, which is what a roster average does not show:
       a high average matters less if the bowler misses weeks. */
    /* Counted from what was bowled FOR this team, not each bowler's season:
       a substitute who filled in belongs here, and a rostered bowler's games
       for another team do not. */
    var byBowler = {};
    var contributors = [];
    team.weeks.forEach(function (w) {
      w.lines.forEach(function (l) {
        var row = byBowler[l.playerId];
        if (!row) {
          row = byBowler[l.playerId] = { id: l.playerId, name: l.name,
                                         placeholder: l.placeholder, pins: 0 };
          contributors.push(row);
        }
        row.pins += l.series;
      });
    });
    contributors.sort(function (a, b) { return b.pins - a.pins; });
    var contributionChart = Charts.bars({
      wideLabel: true,
      rows: contributors.map(function (p) {
        var share = team.pins ? p.pins / team.pins * 100 : 0;
        return {
          label: p.name,
          value: share,
          display: share.toFixed(1) + '%',
          href: p.placeholder ? null : '#/player/' + p.id,
          title: p.name + ': ' + UI.big(p.pins) + ' of the team\u2019s ' +
                 UI.big(team.pins) + ' pins',
        };
      }),
    });

    var rosterChart = Charts.bars({
      wideLabel: true,
      rows: team.players.filter(function (p) { return p.games > 0; }).map(function (p) {
        return {
          label: p.name, value: p.average, display: UI.avg(p.average),
          href: p.placeholder ? null : '#/player/' + p.id,
          title: p.name + ': ' + UI.avg(p.average) + ' average over ' + plural(p.games, 'game'),
        };
      }),
    });

    /* Week-by-week team results. */
    var resultColumns = [
      { key: 'week', label: 'Wk', className: 'col-rank', defaultDir: 'asc',
        value: function (r) { return r.number; },
        render: function (r) { return String(r.number); } },
      { key: 'date', label: 'Date', className: 'col-tight muted', optional: true, defaultDir: 'asc',
        value: function (r) { return r.date; },
        render: function (r) { return UI.shortDate(r.date); } },
      { key: 'lanes', label: 'Lanes', className: 'col-tight muted', optional: true, defaultDir: 'asc',
        value: function (r) { return r.lanes; },
        render: function (r) {
          return r.lanes || el('span', { class: 'muted', text: '—' });
        } },
      { key: 'opponent', label: 'Opponent', className: 'col-name', defaultDir: 'asc',
        value: function (r) { return r.opponentId ? model.teamsById[r.opponentId].number : null; },
        render: function (r) {
          if (!r.opponentId) return el('span', { class: 'muted', text: '—' });
          return teamLink(model.teamsById[r.opponentId]);
        } },
    ];

    for (var g = 0; g < games; g++) {
      (function (idx) {
        resultColumns.push({ key: 'g' + idx, label: 'G' + (idx + 1), optional: true,
          value: function (r) { return r.gameTotals[idx]; },
          render: function (r) {
            var value = r.gameTotals[idx];
            if (value == null) return el('span', { class: 'muted', text: '—' });
            return best(value === team.highGame, UI.num(value));
          } });
      })(g);
    }

    resultColumns.push(
      { key: 'series', label: 'Series', className: 'num-strong',
        value: function (r) { return r.series; },
        render: function (r) { return (r.forfeit && !r.gameTotals.length) ? el('span', { class: 'muted', text: '—' }) : best(r.series === team.highSeries, UI.num(r.series)); } },
      { key: 'handicap', label: 'Hdcp', className: 'muted', optional: true,
        value: function (r) { return r.handicap; },
        render: function (r) { return (r.forfeit && !r.gameTotals.length) ? el('span', { class: 'muted', text: '—' }) : UI.num(r.handicap); } },
      { key: 'hdcpSeries', label: 'Hdcp Ser', className: 'muted', optional: true,
        value: function (r) { return r.hdcpSeries; },
        render: function (r) { return (r.forfeit && !r.gameTotals.length) ? el('span', { class: 'muted', text: '—' }) : UI.num(r.hdcpSeries); } },
      { key: 'margin', label: 'Margin',
        value: function (r) { return r.margin; },
        render: function (r) {
          if (r.margin == null) return el('span', { class: 'muted', text: '—' });
          return el('span', {
            class: r.margin > 0 ? 'result-W' : r.margin < 0 ? 'result-L' : 'muted',
            text: signed(r.margin, 0),
          });
        } },
      { key: 'points', label: 'Pts',
        value: function (r) { return r.points; },
        render: function (r) { return [UI.points(r.points), sheetMark(r.note)]; } },
      { key: 'result', label: 'Res', sortable: false,
        render: function (r) {
          if (!r.result) return el('span', { class: 'muted', text: '—' });
          var mark = el('span', { class: 'result-' + r.result, text: r.result });
          /* Flag the nights the handicap decided it. */
          if (r.wonOnHandicap || r.lostOnHandicap) {
            return el('span', {
              title: r.wonOnHandicap
                ? 'Out-pinned on scratch, won on handicap'
                : 'Out-pinned the opponent, lost on handicap',
            }, [mark, el('span', { class: 'hdcp-mark', text: 'ᴴ' })]);
          }
          return mark;
        } }
    );

    var results = team.weeks.length
      ? el('div', null, [
          UI.table({ columns: resultColumns, rows: team.weeks, state: state.teamResults,
                     onSort: function () { renderTeam(); } }),
          sheetNotes(team.weeks.map(function (w) { return w.note; })),
        ])
      : UI.empty('No results recorded for this team yet.');

    /* Roster averages. */
    var roster = team.players.length
      ? UI.table({
          columns: [
            { key: 'name', label: 'Bowler', className: 'col-name', defaultDir: 'asc',
              value: function (r) { return r.name; },
              render: function (r) {
                return bowlerCell(r);
              } },
            { key: 'games', label: 'Gms', className: 'muted', optional: true,
              value: function (r) { return r.games; },
              render: function (r) { return UI.num(r.games); } },
            { key: 'average', label: 'Avg', className: 'num-strong',
              value: function (r) { return r.average; },
              render: function (r) { return UI.avg(r.average); } },
            { key: 'highGame', label: 'High',
              value: function (r) { return r.highGame; },
              render: function (r) { return UI.num(r.highGame); } },
            { key: 'highSeries', label: 'High Ser', optional: true,
              value: function (r) { return r.highSeries; },
              render: function (r) { return UI.num(r.highSeries); } },
            { key: 'pins', label: 'Pins', className: 'muted', optional: true,
              value: function (r) { return r.pins; },
              render: function (r) { return UI.num(r.pins); } },
          ].concat(model.scoring.useHandicap ? [
            { key: 'handicap', label: 'Hdcp', className: 'muted', optional: true,
              value: function (r) { return r.handicap; },
              render: function (r) { return UI.num(r.handicap); } },
            { key: 'handicapAverage', label: 'Hdcp Avg', className: 'muted', optional: true,
              value: function (r) { return r.handicapAverage; },
              render: function (r) { return UI.avg(r.handicapAverage); } },
          ] : []),
          rows: team.players,
          state: state.teamRoster,
          onSort: function () { renderTeam(); },
        })
      : UI.empty('No bowlers on this roster yet.');
    roster = el('div', null, [roster, legendBody(team.players)]);

    /* One week's individual lines, chosen from a picker. */
    var weekNumbers = team.weeks.map(function (w) { return w.number; });
    var selected = state.teamWeek[team.id];
    if (weekNumbers.indexOf(selected) === -1) selected = weekNumbers[weekNumbers.length - 1];

    var weekSection;
    if (!weekNumbers.length) {
      weekSection = UI.empty('Weekly scores appear here once results are added.');
    } else {
      var week = team.weeks.filter(function (w) { return w.number === selected; })[0];
      var picker = el('div', { class: 'card-body' }, el('div', { class: 'controls' }, [
        el('div', { class: 'control-field' }, [
          el('label', { for: 'week-pick', text: 'Week' }),
          el('select', {
            id: 'week-pick',
            onchange: function (e) {
              state.teamWeek[team.id] = Number(e.target.value);
              renderTeam();
            },
          }, team.weeks.map(function (w) {
            return el('option', {
              value: w.number,
              selected: w.number === selected,
            }, 'Week ' + w.number + (w.date ? ' · ' + UI.shortDate(w.date) : ''));
          })),
        ]),
      ]));

      var lineColumns = [
        { key: 'name', label: 'Bowler', className: 'col-name', defaultDir: 'asc',
          value: function (r) { return r.name; },
          render: function (r) { return bowlerCell(r); } },
      ];
      for (var i = 0; i < games; i++) {
        (function (idx) {
          lineColumns.push({ key: 'g' + idx, label: 'G' + (idx + 1),
            value: function (r) { return r.games[idx]; },
            render: function (r) {
              return r.games[idx] == null
                ? el('span', { class: 'muted', text: '—' })
                : UI.num(r.games[idx]);
            } });
        })(i);
      }
      lineColumns.push({ key: 'series', label: 'Series', className: 'num-strong',
        value: function (r) { return r.series; },
        render: function (r) { return UI.num(r.series); } });
      lineColumns = withHandicap(lineColumns, [
        { key: 'handicap', label: 'Hdcp', className: 'muted', optional: true,
          value: function (r) { return r.handicap; },
          render: function (r) { return UI.num(r.handicap); } },
        { key: 'hdcpSeries', label: 'Hdcp Ser', className: 'muted', optional: true,
          value: function (r) { return r.hdcpSeries; },
          render: function (r) { return UI.num(r.hdcpSeries); } },
      ]);

      var lines = week.lines.length
        ? UI.table({ columns: lineColumns, rows: week.lines, state: state.teamLines,
                     onSort: function () { renderTeam(); } })
        : UI.empty('Nobody bowled for this team in week ' + selected + '.');

      var totals = el('div', { class: 'card-body' }, el('p', { class: 'muted' }, [
        'Team total: ',
        el('span', { class: 'pill', text: UI.num(week.series) + ' scratch' }),
        ' ',
        el('span', { class: 'pill', text: UI.num(week.hdcpSeries) + ' with handicap' }),
        week.opponentId ? ' vs ' + teamText(model.teamsById[week.opponentId]) : '',
        week.points != null ? ' · ' + UI.points(week.points) + '–' + UI.points(week.opponentPoints) + ' points' : '',
        week.margin != null
          ? ' · ' + (week.margin >= 0 ? 'ahead by ' : 'short by ') +
            UI.num(Math.abs(week.margin)) + ' on handicap pinfall'
          : '',
      ]));

      weekSection = el('div', null,
                       [picker, lines, legendBody(week.lines), totals]);
    }

    draw([
      el('a', { class: 'back-link', href: '#/teams' }, ['←', ' All teams']),
      el('section', { class: 'banner' }, [
        Avatars.banner(team.name),
        el('div', { class: 'banner-text' }, [
          el('h1', null, numbered(team.number, team.name)),
          el('p', { text: describeTeam(team, standing) }),
        ]),
      ]),
      summary,
      chartPair(
        UI.card('Series by week', 'With handicap', cardBody(seriesChart),
              "This team's three-game total for each week with handicap added - the number the match points are decided on. The rule marks their own average."),
        UI.card('League position', 'Place in the standings each week', cardBody(positionChart),
              "Where this team sat in the standings after each week. Higher on the chart is a better position.")
      ),
      chartPair(
        UI.card('Roster averages', 'Season to date', cardBody(rosterChart),
              "Each bowler's season scratch average, so the shape of the roster reads at a glance."),
        UI.card('Share of team pins', 'Who is carrying the load',
                cardBody(contributionChart),
              "What proportion of the team's total pinfall each bowler has contributed. This catches something an average does not: a high average counts for less if the bowler misses weeks.")
      ),
      UI.card('Head to head', 'Every opponent faced so far', headToHead(team),
              "Every opponent this team has met, with the record against them and how the points split in those matches."),
      UI.card('Weekly results', 'Scratch unless marked Hdcp', results,
              "Every week this team has bowled: the lane pair, each game's team total, the series, and the margin against the opponent in handicap pinfall. An H beside the result means the handicap decided it."),
      UI.card('Scores by week', 'Scratch unless marked Hdcp', weekSection,
              "Every bowler's individual line for the week you pick, adding up to the team totals underneath."),
      UI.card('Roster', 'Scratch unless marked Hdcp', roster,
              "Season figures for every bowler on the team, scratch and with handicap."),
    ]);

    function renderTeam() { teamViewRedraw(team.id); }
  }

  /* teamView rebuilds from scratch on sort; this keeps the call site tidy. */
  function teamViewRedraw(teamId) { teamView(teamId); }

  function headToHead(team) {
    if (!team.headToHead.length) return UI.empty('No matches recorded yet.');
    return UI.table({
      columns: [
        { key: 'name', label: 'Opponent', className: 'col-name link-cell', sortable: false,
          render: function (r) { return teamLink(model.teamsById[r.opponentId]); } },
        { key: 'played', label: 'Met', className: 'muted', sortable: false,
          render: function (r) { return UI.num(r.played); } },
        { key: 'record', label: 'W-L', className: 'num-strong', sortable: false,
          render: function (r) {
            return r.wins + '-' + r.losses + (r.ties ? '-' + r.ties : '');
          } },
        { key: 'points', label: 'Pts', sortable: false,
          render: function (r) {
            return UI.points(r.points) + '\u2013' + UI.points(r.opponentPoints);
          } },
      ],
      rows: team.headToHead, state: null, onSort: function () {},
    });
  }

  function describeTeam(team, standing) {
    var bits = [];
    if (standing) bits.push('#' + standing.rank + ' of ' + standing.of);
    bits.push(plural(UI.points(team.points), 'point'));
    if (team.weeks.length) bits.push(plural(team.weeks.length, 'week') + ' bowled');
    return bits.join(' · ');
  }

  /* Pins the league moved on an earlier week without saying which game.
     They are in the totals and the average, so the page says where from. */
  function adjustmentNote(player) {
    if (!player.adjustments.length) return null;
    return el('div', { class: 'card-body' }, el('p', { class: 'legend' },
      player.adjustments.map(function (a) {
        return el('span', { class: 'legend-item' }, [
          el('strong', { text: signed(a.pins, 0) + ' pins' }),
          ' in the season totals that are not in any game above. ' + a.note,
        ]);
      })));
  }

  /* ---------- player drill-down ---------- */

  function playerView(playerId) {
    var player = model.playersById[playerId];
    if (!player) return notFound('That bowler is not in the league.');

    document.title = player.name + ' · ' + APP_NAME;

    var games = gameCount();
    var standing = player.trend.length ? player.trend[player.trend.length - 1] : null;
    var tiles = [
      UI.stat('Average', UI.avg(player.average),
              "Total pins divided by games, across the whole season. Like the league's own sheet, it counts any blind scores entered for missed nights. This is the number the leaderboard ranks on."),
      UI.stat('vs book', signed(player.vsBook),
              "How far the season average sits above or below the book average the handicap is set from. Early on, one good or bad night moves this a long way."),
      UI.stat('League rank', standing ? '#' + standing.rank : '—',
              "Position among every bowler in the league with a recorded score, by season average."),
      UI.stat('High game', UI.num(player.highGame),
              "The best single game this bowler has thrown this season."),
      UI.stat('High series', UI.num(player.highSeries),
              "The best three-game total this bowler has thrown in one night."),
      UI.stat('Games', UI.num(player.games),
              "How many games count toward this bowler's average, blind scores for missed nights included, as the league counts them."),
      UI.stat('Total pins', UI.big(player.pins),
              "Every pin behind this bowler's average this season, blind scores included."),
      model.scoring.useHandicap
        ? UI.stat('Handicap', UI.num(player.handicap),
              "Pins added to every game, worked out as 90% of the gap between the book average and 220. A higher book average means a smaller handicap.")
        : UI.stat('Book average', UI.avg(player.entryAverage),
              "The established average the handicap is calculated from, carried over rather than worked out from this season."),
      UI.stat('Consistency', player.spread == null ? '—' : '± ' + UI.avg(player.spread),
              "How far a typical game sits from this bowler's own average. A low number is a steady bowler, a high one is streaky."),
      UI.stat('Last ' + (player.recent ? plural(player.recent.weeks, 'week') : '3 weeks'),
              player.recent ? UI.avg(player.recent.average) : '—',
              "The average over the last three weeks bowled, or fewer if the season is younger than that. Compare it with the season average to see who is running hot or cold."),
      UI.stat('Recent form', player.recent ? signed(player.recent.delta) : '—',
              "The last three weeks against the season average. Positive means bowling better lately than the season as a whole."),
      model.scoring.useHandicap
        ? UI.stat('Hdcp average', UI.avg(player.handicapAverage),
              "The season average with the handicap added - what this bowler contributes to a team total in practice.")
        : UI.stat('Weeks', UI.num(player.weeksBowled),
              "How many weeks this bowler has bowled in. It can be fewer than games divided by three if they missed a night."),
    ];

    /* Running average after each week, so a hot or cold streak is visible. */
    var runningPins = 0;
    var runningGames = 0;
    var nights = player.weeks.concat(player.blinds)
      .sort(function (a, b) { return a.number - b.number; });
    var pending = player.adjustments.slice();
    var rows = nights.map(function (week) {
      var counted = !week.blind || week.counted;
      /* A league adjustment lands in the running average on the week it
         followed. */
      pending = pending.filter(function (a) {
        if (a.afterWeek > week.number) return true;
        runningPins += a.pins;
        return false;
      });
      if (counted) {
        runningPins += week.series;
        runningGames += week.games.length;
      }
      var forTeam = week.teamId && week.teamId !== player.teamId
        ? model.teamsById[week.teamId] : null;
      return {
        name: 'Week ' + week.number,
        number: week.number,
        blind: !!week.blind,
        counted: counted,
        role: week.blind ? 'absentee' : null,
        forTeam: forTeam,
        date: week.date,
        games: week.games,
        series: week.series,
        average: week.average,
        running: runningPins / runningGames,
      };
    });

    var columns = [
      { key: 'week', label: 'Wk', className: 'col-rank', defaultDir: 'asc',
        value: function (r) { return r.number; },
        render: function (r) {
          return r.blind ? el('span', null, [roleTag('absentee'), ' ', String(r.number)])
            : String(r.number);
        } },
      { key: 'date', label: 'Date', className: 'col-tight muted', optional: true, defaultDir: 'asc',
        value: function (r) { return r.date; },
        render: function (r) { return UI.shortDate(r.date); } },
    ];
    /* Only when some week was bowled for another team — for a sub, always. */
    if (rows.some(function (r) { return r.forTeam; })) {
      columns.push({ key: 'for', label: 'For', className: 'col-tight', sortable: false,
        render: function (r) {
          var t = r.forTeam || model.teamsById[player.teamId];
          return teamLink(t);
        } });
    }
    for (var i = 0; i < games; i++) {
      (function (idx) {
        columns.push({ key: 'g' + idx, label: 'G' + (idx + 1),
          value: function (r) { return r.games[idx]; },
          render: function (r) {
            var value = r.games[idx];
            if (value == null) return el('span', { class: 'muted', text: '—' });
            if (r.blind) return el('span', { class: 'muted', text: UI.num(value) });
            return best(value === player.highGame, UI.num(value));
          } });
      })(i);
    }
    columns.push(
      { key: 'series', label: 'Series', className: 'num-strong',
        value: function (r) { return r.series; },
        render: function (r) {
          if (r.blind) return el('span', { class: 'muted blind-series', text: UI.num(r.series) });
          return best(r.series === player.highSeries, UI.num(r.series));
        } },
      { key: 'hdcpSeries', label: 'Hdcp Ser', className: 'muted', optional: true,
        value: function (r) { return r.series + player.handicap * r.games.length; },
        render: function (r) {
          if (!model.scoring.useHandicap) return el('span', { class: 'muted', text: '—' });
          return UI.num(r.series + player.handicap * r.games.length);
        } },
      { key: 'average', label: 'Avg', optional: true,
        value: function (r) { return r.average; },
        render: function (r) { return UI.avg(r.average); } },
      { key: 'running', label: 'Season Avg', className: 'muted', optional: true,
        value: function (r) { return r.running; },
        render: function (r) { return UI.avg(r.running); } }
    );

    var body = rows.length
      ? el('div', null, [
          UI.table({ columns: columns, rows: rows, state: state.playerWeeks,
                     onSort: function () { playerView(playerId); } }),
          legendBody(rows),
          adjustmentNote(player)])
      : UI.empty('No scores recorded for ' + player.name + ' yet.');

    var subtitle = [];
    if (standing) subtitle.push('#' + standing.rank + ' of ' + plural(standing.of, 'bowler'));
    subtitle.push(UI.avg(player.average) + ' average');

    /* Every game in season order, coloured by which side of the bowler's own
       average it finished on. */
    var gameChart = Charts.columns({
      points: player.weeks.reduce(function (acc, week) {
        week.games.forEach(function (score, i) {
          acc.push({
            label: 'Week ' + week.number + ', game ' + (i + 1),
            axis: i === 0 ? String(week.number) : '',
            value: score,
            caption: UI.num(week.series) + ' series that night',
          });
        });
        return acc;
      }, []),
      reference: player.average ? { value: player.average, label: 'avg ' + UI.avg(player.average) } : null,
      label: 'Every game bowled',
    });

    var averageChart = Charts.line({
      points: player.trend.map(function (t) {
        return {
          label: 'Week ' + t.week,
          axis: String(t.week),
          value: t.average,
          caption: t.series != null ? UI.num(t.series) + ' series' : 'did not bowl',
        };
      }),
      format: function (v) { return UI.avg(v); },
      reference: { value: model.summary.average, label: 'league ' + UI.avg(model.summary.average) },
      label: 'Season average by week',
    });

    var rankChart = Charts.line({
      points: player.trend.map(function (t) {
        return {
          label: 'Week ' + t.week,
          axis: String(t.week),
          value: t.rank,
          caption: UI.avg(t.average) + ' average, of ' + plural(t.of, 'bowler'),
        };
      }),
      domain: [1, standing ? standing.of : model.summary.bowlers],
      invert: true,
      integerTicks: true,
      format: function (v) { return '#' + Math.round(v); },
      formatAxis: function (v) { return '#' + Math.round(v); },
      label: 'League rank by week',
    });

    draw([
      el('a', { class: 'back-link', href: '#/bowlers' }, ['←', ' All bowlers']),
      el('section', { class: 'profile' }, [
        Avatars.player(player.name),
        el('div', { class: 'profile-text' }, [
          el('h1', { text: player.name }),
          el('p', { text: subtitle.join(' · ') }),
          el('p', { class: 'muted' }, player.teamId ? [
            'Bowls for ',
            teamLink(model.teamsById[player.teamId]),
            player.substitute ? ' · substitute' : '',
          ] : ['League substitute \u2014 bowls for whichever team is short']),
        ]),
      ]),
      UI.statGrid(tiles),
      UI.card('Every game', 'Each game this season, in order', cardBody(gameChart),
              "Every single game this bowler has thrown, in the order they were bowled. The rule across the middle is their season average, so peaks and troughs are easy to read."),
      chartPair(
        UI.card('Average by week', 'Season to date after each night', cardBody(averageChart),
              "This bowler's season average as it stood after each week, against the league average. It steadies as the season goes on."),
        UI.card('League rank by week', 'Against every bowler with a score', cardBody(rankChart),
              "Where this bowler ranked among everyone in the league after each week. Higher on the chart is a better rank.")
      ),
      UI.card('Month by month', 'Games, average, high and low game for each month',
              UI.monthGrid({ rows: monthRows(player.weeks), empty: 'No scores recorded yet.' }),
              "Each figure is shaded in proportion to this bowler's best month for it, and the tab in a corner marks that best month. Blind scores for missed nights are left out; only games actually bowled count."),
      UI.card('Scores by week',
              games + ' games per week · scratch unless marked Hdcp', body,
              "Every week this bowler has bowled, with each game, the series, that night's average, and the season average as it stood afterwards."),
      chartPair(
        UI.card('By game', 'Slow starter or strong finisher',
                slotTable(player.slots, player.average),
              "This bowler's average in the first, second and third game of the night, against their own overall average. It shows whether they warm up or fade."),
        UI.card('Milestones', 'Scores worth remembering', el('div', null, [
          el('div', { class: 'card-body' }, milestoneRow(player.milestones)),
          player.entryAverage != null
            ? el('div', { class: 'card-body' }, el('p', { class: 'muted', text:
                'Book average ' + player.entryAverage + ', carrying ' +
                UI.avg(player.average) + ' — ' + signed(player.vsBook) + '.' }))
            : null,
        ]),
              "A count of this bowler's notable scores - 200 and 250 games, 600 and 700 series - and how their season average compares with their book average.")
      ),
    ]);
  }

  /* ---------- shared bits ---------- */

  /* A bowler's nights grouped by calendar month, oldest first, for the month-by-month grid. */
  function monthRows(weeks) {
    var by = {};
    weeks.forEach(function (w) {
      var key = String(w.date || '').slice(0, 7);
      if (!key) return;
      var m = by[key] = by[key] || { key: key, games: 0, pins: 0, high: null, low: null };
      w.games.forEach(function (g) {
        m.games++; m.pins += g;
        m.high = m.high == null ? g : Math.max(m.high, g);
        m.low = m.low == null ? g : Math.min(m.low, g);
      });
    });
    return Object.keys(by).sort().map(function (k) {
      var m = by[k];
      return { key: k, games: m.games, average: m.games ? m.pins / m.games : null, high: m.high, low: m.low };
    });
  }

  /* Signed numbers read better with an explicit +. */
  function signed(value, digits) {
    if (value == null || !isFinite(value)) return '—';
    var text = Math.abs(value).toFixed(digits == null ? 1 : digits);
    return (value > 0 ? '+' : value < 0 ? '\u2212' : '') + text;
  }

  function milestoneRow(milestones) {
    var pills = [];
    function add(counts, noun) {
      Object.keys(counts).forEach(function (mark) {
        if (!counts[mark]) return;
        pills.push(el('span', { class: 'pill',
          text: counts[mark] + ' \u00d7 ' + mark + '+ ' + noun }));
      });
    }
    add(milestones.games, 'game');
    add(milestones.series, 'series');
    if (!pills.length) {
      return el('p', { class: 'muted', text: 'No milestone scores yet.' });
    }
    return el('div', { class: 'pill-row' }, pills);
  }

  /* Game 1/2/3 averages against the overall average they belong to. */
  function slotTable(slots, baseline) {
    if (!slots.length) return UI.empty('No games recorded yet.');
    return UI.table({
      columns: [
        { key: 'game', label: 'Game', className: 'col-name', sortable: false,
          render: function (r) { return 'Game ' + r.game; } },
        { key: 'average', label: 'Average', className: 'num-strong', sortable: false,
          render: function (r) { return UI.avg(r.average); } },
        { key: 'delta', label: 'vs overall', sortable: false,
          render: function (r) {
            var delta = r.average - baseline;
            return el('span', {
              class: delta > 0 ? 'result-W' : delta < 0 ? 'result-L' : 'muted',
              text: signed(delta),
            });
          } },
        { key: 'games', label: 'Games', className: 'muted', optional: true, sortable: false,
          render: function (r) { return UI.num(r.games); } },
      ],
      rows: slots, state: null, onSort: function () {},
    });
  }

  function plural(count, word) {
    return count + ' ' + word + (Number(count) === 1 ? '' : 's');
  }

  function record(team) {
    return team.wins + '-' + team.losses + (team.ties ? '-' + team.ties : '');
  }

  /* The podium gets a medal; everyone else gets a plain number. Only ever a
     decoration on top of the number that is already there. */
  function rankMark(index) {
    var place = index + 1;
    if (place > 3) return String(place);
    return el('span', { class: 'medal medal-' + place, text: String(place) });
  }

  function best(isBest, content) {
    return isBest ? el('span', { class: 'best', title: 'Season best', text: content }) : content;
  }

  function leagueSubtitle() {
    var bits = [];
    if (model.league.season) bits.push('Season ' + model.league.season);
    if (model.weeks.length) {
      var last = model.weeks[model.weeks.length - 1];
      bits.push('through week ' + last.number +
                (model.league.weeksInSeason ? ' of ' + model.league.weeksInSeason : ''));
      if (last.date) bits.push(UI.longDate(last.date));
    } else {
      bits.push('no weeks recorded yet');
    }
    return bits.join(' · ');
  }

  function sampleNotice() {
    if (!model.league.sampleData) return null;
    return el('div', { class: 'notice' }, [
      el('span', { 'aria-hidden': 'true' }, '🎳'),
      el('div', null, [
        el('strong', { text: 'Showing placeholder data' }),
        'These are made-up bowlers and scores so you can see the layout. Replace data/league.js with the real league and drop the "sampleData" flag.',
      ]),
    ]);
  }

  function notFound(message) {
    document.title = 'Not found · ' + APP_NAME;
    draw([
      pageHead('Not found', message, '#/', 'Overview'),
      el('section', { class: 'card' }, UI.empty('Check the link, or head back to the overview.')),
    ]);
  }

  function draw(children) {
    UI.clear(viewRoot);
    UI.append(viewRoot, children.filter(Boolean));
  }

  /* ---------- routing ---------- */

  function route() {
    var hash = location.hash.replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean).map(decodeURIComponent);

    if (parts[0] === 'team' && parts[1]) return teamView(parts[1]);
    if (parts[0] === 'player' && parts[1]) return playerView(parts[1]);
    if (parts[0] === 'teams') return teamsView();
    if (parts[0] === 'bowlers') return playersView();
    if (parts[0] === 'compare') return compareView(parts[1], parts[2]);
    if (parts[0] === 'week') return weekView(parts[1]);
    if (parts[0] === 'rules') return rulesView();
    /* Not linked from anywhere: a private tool, behind a passphrase. */
    if (parts[0] === 'shots') return shotsView(parts.slice(1));
    return overviewView();
  }

  function shotsView(rest) {
    document.title = 'Shot tracker \u00b7 ' + APP_NAME;
    if (!window.ShotsView) return notFound('The shot tracker did not load.');
    window.ShotsView.mount(viewRoot, rest);
  }

  function navigated() {
    /* A name typed on the bowler tab would hide everything on the team tab. */
    state.search = '';
    route();
    window.scrollTo(0, 0);
  }

  /* ---------- theme ---------- */

  function initTheme() {
    var button = document.getElementById('theme-toggle');
    var saved = null;
    try { saved = localStorage.getItem('bowling-theme'); } catch (e) { /* private mode */ }
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    button.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      if (!current) {
        current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      var next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('bowling-theme', next); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- the way into the private shot tracker ---------- */

  /* Two ways in, neither marked. The tracker asks for a passphrase anyway, so
     this is only about not putting a door in front of everyone.
       1. The ten dots under the footer are a pin deck. Pick up the 7-10 split:
          tap the 7, then the 10.
       2. Tap the logo five times, each within a moment of the last. */
  function initSecrets() {
    function enter() {
      try { if (navigator.vibrate) navigator.vibrate([25, 45, 25]); } catch (e) { /* no haptics */ }
      location.hash = '#/shots';
    }

    var deck = document.getElementById('footer-deck');
    if (deck) {
      [[7, 8, 9, 10], [4, 5, 6], [2, 3], [1]].forEach(function (row) {
        deck.appendChild(el('span', { class: 'deck-row' }, row.map(function (n) {
          return el('span', { class: 'deck-pin', 'data-pin': String(n) });
        })));
      });
      var armed = 0;
      deck.addEventListener('click', function (e) {
        var pin = Number(e.target && e.target.getAttribute && e.target.getAttribute('data-pin'));
        if (!pin) return;
        var t = Date.now();
        if (pin === 7) armed = t;
        else if (pin === 10 && armed && t - armed < 4000) { armed = 0; enter(); }
        else armed = 0;
      });
    }

    var brand = document.querySelector('.brand');
    if (brand) {
      var taps = 0;
      var last = 0;
      brand.addEventListener('click', function (e) {
        var t = Date.now();
        taps = t - last < 1500 ? taps + 1 : 1;
        last = t;
        /* The logo is a link home; stop that from undoing the way in. */
        if (taps >= 5) { taps = 0; e.preventDefault(); enter(); }
      });
    }
  }

  /* ---------- boot ---------- */

  function start() {
    viewRoot = document.getElementById('view');
    initTheme();

    var raw = window.LEAGUE_DATA;
    if (!raw) {
      viewRoot.appendChild(UI.empty('Could not load data/league.js — check that the file is present and valid JavaScript.'));
      return;
    }

    model = window.LeagueStats.build(raw);

    var footer = [];
    var where = [model.league.name, model.league.venue, model.league.night]
      .filter(Boolean).join(' · ');
    if (where) footer.push(where + '.');
    if (model.scoring.useHandicap) {
      var rule = 'Handicap: ' + model.scoring.handicapPercent + '% of ' +
                 model.scoring.handicapBasis + '.';
      /* Until a bowler has bowled enough games the number comes off last
         season's book average, which is worth saying while it is true. */
      if (model.scoring.establishAfterGames) {
        var settled = model.players.filter(function (p) {
          return !p.placeholder && p.established;
        }).length;
        rule += settled
          ? ' Averages establish after ' + model.scoring.establishAfterGames + ' games.'
          : ' Off last season\u2019s averages until ' +
            model.scoring.establishAfterGames + ' games are bowled.';
      }
      footer.push(rule);
    }
    footer.push('Averages are season to date.');
    if (model.weeks.length) footer.push(plural(model.weeks.length, 'week') + ' recorded.');
    document.getElementById('footer-note').textContent = footer.join(' ');

    window.addEventListener('hashchange', navigated);
    initSecrets();
    route();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
