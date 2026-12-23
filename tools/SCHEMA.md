# `data/league.js` reference

The file sets one global:

```js
window.LEAGUE_DATA = { league, scoring, teams, players, weeks };
```

Everything inside is plain JSON. Nothing else in the project needs editing to
add a week of scores.

## `league`

| Field | Example | Notes |
|---|---|---|
| `name` | `"Championship League 2026-27"` | Shown in the header and page titles. |
| `season` | `"2026-27"` | |
| `venue` | `"Leisure Time Bowling"` | Optional. |
| `night` | `"Tuesdays, 6:30 PM"` | Optional. |
| `weeksInSeason` | `32` | Optional — drives "through week 4 of 32". |
| `halfLength` | `16` | Rule 1: the season is bowled in halves of this many weeks. Standings are tallied per half as well as for the season. Omit for a single continuous season. |
| `positionRounds` | `[16, 32]` | Rule 1: the week each half finishes on. |
| `rollOff` | `{ "date": "2027-04-27", "teamsPerHalf": 4 }` | Rule 2: how many teams from each half qualify, and when they bowl. Drives the roll-off card. |
| `offWeeks` | `[{ "date": "2026-12-29", "note": "…" }]` | Scheduled weeks with no bowling. Recorded for reference; week numbers are not affected. |
| `sampleData` | `true` | Optional. Shows a "placeholder data" banner. Delete for real seasons. |

## `scoring`

| Field | Default | Notes |
|---|---|---|
| `gamesPerWeek` | `3` | |
| `useHandicap` | `false` | |
| `handicapBasis` | `220` | |
| `handicapPercent` | `90` | Handicap = `floor((basis − average) × percent/100)`, never below 0. |
| `establishAfterGames` | `12` | League rule 9. A bowler's first 12 games are handicapped off `entryAverage`; from game 13 the average they have actually bowled takes over. Each week is scored on the handicap in force when it was bowled, decided by the games completed before it — so no week is ever rescored. Counted in games, not weeks, so a bowler who misses nights establishes later. |
| `pointsPerGame` | `1` | Points for winning a single game. |
| `pointsForSeries` | `1` | Points for winning total pinfall. |

## `teams`

```json
{ "id": "t7", "name": "Team 7" }
```

The team's league number (shown beside its name everywhere on the site) comes
from the digits in `id`, so `t7` is team 7. Add `"number": 7` only if an id
ever stops matching the league's numbering.

`id` is any stable string. It shows up in URLs (`#/team/t7`), so keep it short
and never reuse one for a different team.

## `players`

```json
{ "id": "p25", "name": "Steve Smith", "teamId": "t8", "entryAverage": 191 }
```

| Field | Notes |
|---|---|
| `entryAverage` | The book average handicap is calculated from. Without it, the season-to-date average is used instead. |
| `placeholder` | `true` for vacant spots and absentee scores. They count toward team totals but are kept off the bowler leaderboard and get no player page. |
| `substitute` | `true` for a league substitute. They may have `"teamId": null` — no team of their own — in which case every score line of theirs must carry a `teamId`. Their games are real, so they keep a place on the bowler leaderboard, tagged "sub". |
| `bowlers` | `2` (or more) on a `placeholder` entry that stands for several unnamed substitutes whose scores are only known together, such as two subs on one team whose individual games the sheet did not give. The validator then allows games up to 300 times that. |
| `role` | `"vacant"` or `"absentee"` — why a `placeholder` line exists. It picks the marker shown beside the name and the sentence in the legend under the table. A `substitute` is tagged from its own flag and needs no `role`. |
| `noBook` | `true` for a bowler with no book average, whose first night was bowled on a handicap taken from the average they bowled that night (so `entryAverage` is that night's average). From the second night the handicap comes off the average they have bowled so far, not off `entryAverage` (Don Dansby: 1070 over 6 is a 178 average and a handicap of 37, where his 177 entry would give 38). |
| `provisional` | `true` when the sheet prints a bare `120` with no `bk`: a new bowler with no average from last season. `entryAverage` is then `120`, which the league uses (handicap 90) until the bowler establishes one. |
| `pinAdjustments` | Pins the league added to or took off an earlier week without the sheet saying which game: `[{ "afterWeek": 2, "pins": 20, "note": "…" }]`. They count in the bowler's pins and average (so in the handicap from the week after `afterWeek`) and in their team's season pinfall (or `teamId`'s, if given), but in no game. |
| `pinAdjustments[].games` | Games the adjustment adds to the bowler's games (default 0). Wesley Hicks's `i173` was left out of his average on the week-6 sheet and put back on the week-7 one: `{ "afterWeek": 6, "pins": 173, "games": 1, "inTeam": true }`. |
| `pinAdjustments[].inTeam` | `true` when the pins are already in the team's totals through a line (the game was bowled and counted that night), so the adjustment changes only the bowler's average and not the team's season pinfall a second time. |
| `bookChanges` | A new book average the league gave a bowler partway through the season: `[{ "afterWeek": 5, "average": 198, "note": "…" }]`. The first 12 games are handicapped off it from the week after `afterWeek` (it overrides `entryAverage`). It may reach back: Dave Terhune joined Bowling Buddies on the week-7 sheet with a book of 198 that was also used to re-figure his week-6 night, so it is `afterWeek: 5`. |

## `weeks`

```json
{
  "number": 1,
  "date": "2026-09-08",
  "scores": [
    { "playerId": "p25", "games": [204, 178, 193] }
  ],
  "matches": [
    { "homeTeamId": "t7", "awayTeamId": "t8", "lanes": "7-8" }
  ]
}
```

- A bowler who missed a week simply has no entry in `scores`. Averages only
  count games actually bowled.
- `lanes` is the pair the match was bowled on, taken from the **Lanes** column
  of the sheet's "Review of Last Week's Bowling". It is optional and affects no
  calculation — it is recorded so that scoring by lane pair can be charted once
  enough weeks have accumulated for the teams to have rotated around the house.
  The validator rejects a malformed pair and a pair used twice in one week.
- `matches` drives the points. By default each match is scored from the
  handicap totals: `pointsPerGame` for each game won, `pointsForSeries` for
  total pinfall, and a split on a tie.
- To override the calculation — a forfeit, a pre-bowl, a league adjustment —
  put the points in directly:

  ```json
  { "homeTeamId": "t7", "awayTeamId": "t8", "homePoints": 4, "awayPoints": 0 }
  ```

  Set both or neither.


### Night held as totals: `teamTotals`

When a night's sheet is not to hand but a later one carries its standings, the night can be kept
as totals: each team's scratch and handicap series for the night, with the matches' points spelled
out (the sheet's own points, or each team's points since the last sheet).

```json
{ "number": 11, "date": "2026-11-24",
  "teamTotals": [{ "teamId": "t6", "series": 2531, "hdcpSeries": 2615, "games": 3 }],
  "matches": [{ "homeTeamId": "t6", "awayTeamId": "t20", "lanes": "9-10", "homePoints": 3, "awayPoints": 1, "note": "…" }] }
```

The team's season pins, handicap pins and points include the night, its series count toward the team's
high series, and the week shows no game scores for the team. Any `scores` lines the week does give still
count for those bowlers (and are listed under their team). Bowlers who bowled the night without a line
get their pins and games from `pinAdjustments` with `"inTeam": true`, which keeps their averages and
handicaps right without counting the pins in the team a second time.

### Score line fields

```json
{ "playerId": "p84", "teamId": "t22", "games": [259, 248, 190] }
{ "playerId": "p96", "games": [220, 220, 220], "blind": true }
```

| Field | Notes |
|---|---|
| `teamId` | The team this line counts for, when it is not the bowler's own — a substitute, or a rostered bowler filling in for another team that night (John Hancock for Bowling Buddies, week 2). Required for a teamless substitute. |
| `blind` | `true` for a blind score (rule 7: ten under the bowler's average). It counts toward the team total, with the bowler's handicap, and, as the league software keeps it, toward the bowler's games, pins and average (so toward the average their handicap comes off once established). It never counts as one of their highs, milestones or form. Printed on the sheet with an `a` prefix, e.g. `a220`. |
| `outOfAverage` | Game numbers (1-based) the sheet prints with an `i` prefix, e.g. `i173` is `"outOfAverage": [3]`. The game counts on the night: in the bowler's series, the team's total and the points. It is left out of the bowler's games, pins and average, and so out of the handicap they are bowled on. |
| `games` with `null` | A game number the bowler did not bowl, when two bowlers share one slot (Neal `[null, 243, 248]` and Adler `[278, null, null]`). Only the games bowled count; each game's team handicap is the sum of the handicaps of the bowlers who threw that game. A team still bowls four a game; the validator warns if more than four bowlers threw one. |
| `inAverage` | `false` on a blind the league leaves out of the bowler's average (from week 4 the sheet stopped counting blinds, and took Oliver Lawson's week-2 one back out). Omit it for a blind the league counts. |

### Match fields

| Field | Notes |
|---|---|
| `homePoints`, `awayPoints` | Set both to use the printed points instead of working them out from the scores. |
| `note` | Why the points above were overridden. Shown under the scoreboard and the team's results, with a † on the points. |

## Adding a week

1. Append a new object to `weeks` with the next `number`, the date, every
   bowler's three games, and that week's matches — including the `lanes` each
   was bowled on, which the sheet lists beside the matchup.
2. Add any new bowlers to `players` first.
3. Run `node tools/validate.js`.
4. Open `index.html` and spot-check one team against the printed sheet.

### Checking a transcription

The quickest way to prove a week was typed in correctly: pick any team and
confirm the **Hdcp Ser** figure on its page matches the handicap total on the
league sheet. If every team matches, the individual scores underneath are
almost certainly right too, and the computed points will agree with the
standings.

## `data/rules.js`

The printed league rules, kept beside the scores so a rule change is a data
edit rather than a code one. Loaded into `window.LEAGUE_RULES` and rendered by
the Rules page.

```json
{ "number": 7, "heading": "Vacancy, blind and new bowlers", "text": "…" }
```

| Field | Notes |
|---|---|
| `title` | Heading shown under the page title. |
| `officers` | `[{ "role": "President", "name": "…" }]`, listed in their own card. |
| `rules[].number` | Printed rule number; also the anchor id, so `#/rules` deep-links as `rule-9`. |
| `rules[].heading` | Short label for scanning on a phone. Optional. |
| `rules[].text` | A string, or an array where each entry is a paragraph. A nested array becomes a lettered sub-list, which is how rule 12's conditions are set. |
