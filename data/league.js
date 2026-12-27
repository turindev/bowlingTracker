/*
 * League data — this is the only file you edit to add scores.
 *
 * It is plain JSON wrapped in one assignment so the site works both on a web
 * host and by opening index.html straight off disk (no server, no build step).
 *
 * See tools/SCHEMA.md for the field reference, and run `node tools/validate.js`
 * after editing to catch typos before they reach the page.
 *
 * Week 1 note: the printed sheet had teams 7 and 8 under each other's names.
 * The roster it labelled "Team 7" is really 8 - Bowlers Anonymous, and that
 * correction is already applied here.
 *
 * Week 2 notes, from the 9/15 sheet:
 *  - Teams 21 and 22 also had their names crossed on the week-1 sheet. The
 *    rosters and scores were right (every bowler's week-1 series reconciles
 *    against week 2's season pins); only the names were swapped back.
 *  - Book averages corrected by the league after week 1: Ken Grizzard 160 to
 *    176, Leon Farmer 195 to 180. (Week 3 put both back; see below.)
 *  - Team 24's week-1 absentees are Aaron White and Jason Day; those lines are
 *    blinds.
 *  - The printed Team 7 and Bowlers Anonymous rosters were scrambled (names,
 *    books and pins crossed). The rosters here are right as they were; only
 *    the week-2 game scores were taken from that part of the sheet. The sheet
 *    scored both teams' week-2 matches as forfeits. Steve confirms Bowlers
 *    Anonymous bowled and beat 9 Pin City 3-1, which is what the scores give,
 *    so that match is scored normally.
 *  - Every other team's week-2 handicap games, and all 22 of those teams'
 *    season points, scratch and handicap pinfall, match the sheet exactly.
 *
 * Week 3 notes, from the 9/22 sheet:
 *  - The league changed many book averages and rescored weeks 1 and 2 with
 *    them; every book here is the week-3 one, and all 24 teams' points after
 *    week 3 match the printed standings. Among them: Ken Grizzard back to 160
 *    and Leon Farmer back to 195 (Strike Scratch Fever v Warriors, week 1, is
 *    4-0 again), and James Gruver 189, which settles Team 7 (now NBO) v House
 *    Hacks in week 2 as House Hacks 3-1 on the scores, so the printed-points
 *    override is gone. Paul Presswood and Wesley Hicks now have books (176,
 *    180).
 *  - The league counts blind scores in a bowler's average (Oliver Lawson 2019
 *    over 9 games includes his week-2 blind), and so does the site now.
 *  - Toby Crisp's week-1 season pins went up by 60. Old School v Team 4 only
 *    comes out 1-3, as printed, if it was game 1, so his 144 is taken as 204.
 *  - Matthew Spicer's week-1 series for Jesse's Gym is gone from his record,
 *    and Jesse's Gym's pinfall fits a vacancy (120 a game) in its place, which
 *    also makes Big Orange Bowling v Jesse's Gym 4-0, as printed.
 *  - Three changes to earlier weeks cannot be placed in a game: Ed Curtis's
 *    season pins are 10 lower on the sheet, Jared King's 33 higher and Thomas
 *    Woody's 20 higher. No match result depends on them. From week 4 they
 *    are in as pinAdjustments (they reach averages, and so handicaps).
 *  - Bobby Bryant (We Got This), Shayne Terry (Hookers and Bowl) and Steven
 *    Adler (Armenian Noodle Dippers) are off the printed rosters, but each
 *    team's totals include a blind for them this week, so they stay on their
 *    teams for now. John Hancock, Grant Benton and Don Speer are listed as
 *    substitutes now; their earlier lines keep the team they bowled for.
 *  - Coty Rymer and Matt Clark (Team 21) are printed with identical games,
 *    202 259 218. Team 21's printed totals include both, so both stand.
 *  - Printed rows for We Got This and Team 10 were one line out of step with
 *    the names; the HDCP totals put each score with the right bowler.
 *
 * Week 4 notes, from the 9/29 sheet:
 *  - All 24 teams' week-4 games and points, every team's points, scratch and
 *    handicap pinfall after week 4, and every bowler's pins, games and
 *    handicap for week 5 match the sheet.
 *  - Blinds bowled this week are left out of the bowlers' averages on the
 *    sheet, and Oliver Lawson's week-2 blind has been taken back out of his;
 *    those lines carry "inAverage": false. Every other earlier blind is
 *    still counted.
 *  - Michael Eisel is off the printed roster, but 9 Pin City's totals carry
 *    a blind for him (183). Bryant, Terry and Adler are back on their teams.
 *  - Bryan Martin and Chad Clark are listed as substitutes now. Subs this
 *    week: Spicer for Old School, Martin for Ruthless, Hancock for Bowling
 *    Buddies, and new sub Don Dansby (177, from his first three games) for
 *    Nutz Out Da Back.
 *  - Most sections were printed one line out of step with the names again;
 *    each score is placed by the pins and HDCP-total arithmetic.
 *
 * Week 5 notes, from the 10/6 sheet:
 *  - All 24 teams' week-5 games and points, every team's points, scratch and
 *    handicap pinfall after week 5, and every bowler's pins, games and
 *    week-6 handicap match the sheet.
 *  - Subs this week: Chad Clark for We The People, Michael Kimble and
 *    Matthew Spicer for Bowling Buddies, Jaydon Phan for Nutz Out Da Back,
 *    Bryan Martin for Ruthless. Kimble and Phan are new; like Don Dansby
 *    they bowled their first night on a handicap taken from the average
 *    they bowled (218 and 197), so that is entered as their book.
 *  - Blinds for Michael Eisel, Davis Segui and Chris Neal are left out of
 *    their averages, as every blind has been since week 4. Eisel's 1171 over
 *    6 does count one blind, so his week-4 one is in his average.
 *  - Don Speer is on Big Orange Bowling's roster again. The sheet shows two
 *    records for him (462 over 3, and 459 over 3 from this week); they are
 *    one player here, 921 over 6.
 *  - The We Got This and Team 10 blocks were printed one line out of step
 *    with the names; each series is placed by the season pins.
 *
 * Week 6 notes, from the 10/13 sheet:
 *  - All 24 teams' week-6 games and points, every team's points, scratch and
 *    handicap pinfall after week 6, and every bowler's pins, games and
 *    week-7 handicap match the sheet.
 *  - Subs this week: Don Dansby for 9 Pin City, Bryan Martin for Balls Out,
 *    Matthew Spicer for Ruthless, John Hancock and Dave Terhune for Bowling
 *    Buddies. Terhune is new; like Kimble and Phan he bowled his first night
 *    on a handicap taken from the average he bowled (168), so that is his book.
 *  - New on rosters: Scott Shafer and Josh Rodda (Hookers and Bowl) and Zach
 *    Price (Armenian Noodle Dippers), each 3 games on their first night at a
 *    handicap off the average they bowled (207, 172 and 208).
 *  - Chris Neal's absent score (printed a212 three times) is a blind, left out
 *    of his average like the others. Wesley Hicks' third game is printed i173:
 *    it counts on the night, in his series and his team's, but not in his
 *    average (1915 over 11 adds up without it), so it is outOfAverage.
 *  - Don Dansby's 1070 over 6 is a 178 average and a handicap of 37 on the
 *    sheet, not the 38 his 177 entry gives. Bowlers with no book average
 *    (Dansby, Kimble, Phan, Terhune, Shafer, Rodda, Price) are noBook: the
 *    first night comes off the average they bowled, every night after off
 *    the average so far.
 *  - Don Speer bowled 463 for Big Orange Bowling. The sheet keeps his two
 *    records apart (922 over 6 on the roster, 462 over 3 under subs); they are
 *    one player here, 1384 over 9.
 *  - Every roster block was printed one line out of step with the names, and
 *    the absent bowlers show a bare 0; each series is placed by the
 *    handicap-total and season-pins arithmetic.
 *
 * Week 7 notes, from the 10/27 sheet (headed Week 7 of 32; the league did not
 * bowl 10/20, so every team has seven weeks):
 *  - Subs this week: John Brogdon (new) and Don Dansby for 9 Pin City, Grant
 *    Benton for Armenian Noodle Dippers, and Matthew Spicer for Bowlers
 *    Anonymous. Brogdon bowled his first night on a handicap off the average
 *    he bowled (196), so that is entered as his book.
 *  - Spicer's line was not printed on the pages we had (the sub list runs on to
 *    page 5). Bowlers Anonymous beat We Got This with 798/895/901 on handicap,
 *    which leaves 178, 191 and 211 scratch at no handicap for a fourth bowler,
 *    so his 580 was entered as Spicer's. The week-8 page 5 confirms it: his
 *    4613 over 21 less his 645 this week is the 3968 over 18 entered here.
 *  - Steve Smith did not bowl. Neal's two games and Adler's one are the
 *    Armenian Noodle Dippers sharing game slots, so their lines carry a blank
 *    (null) for the game they missed. Duffee's a180 and Matt Linan's a182 are
 *    blinds, left out of their averages like the others.
 *  - Roster changes: Dave Terhune and John Hancock joined Bowling Buddies;
 *    Steven Monroe and Tanner Kincaid are substitutes now (their earlier
 *    lines name their teams). Keith Jackson is new on Jesse's Gym, 3 games on
 *    a handicap off the 204 he bowled. Terhune's book of 198 was first used for
 *    week 7 (see the week-8 notes for week 6).
 *  - Wesley Hicks' i173 is back in his average (2088 over 12, handicap 41), as
 *    a pin adjustment after week 6, so the week-6 figures still match that sheet.
 *  - Duane Mayo's 177, 177, 177 is printed as ordinary scores, not a blind.
 *
 * Week 8 notes, from the 11/3 sheet (headed Week 8 of 32, printed 11/7; page 5
 * is the rest of the substitute list):
 *  - Six teams bowled a sub, and each fits the printed team game totals to the
 *    pin: Don Dansby for 9 Pin City, Chad Clark for We The People, Matthew
 *    Spicer for Hookers and Bowl, Grant Benton for Armenian Noodle Dippers,
 *    Michael Kimble for Nutz Out Da Back and Bryan Martin for Stars & Strikes.
 *    Shane Armstrong (new, id 122) bowled for Team 18; his first night is on a
 *    handicap off the 163 he bowled (51), like Brogdon and Dansby before him.
 *  - Absent: Ed Curtis, Leon Farmer, Michael Eisel, Josh Malek, Jayson
 *    Scoggins, Steven Adler, Hunter Moffitt, Jerry Lance, Don Speer, Tim
 *    Berthianne, Porky Davis and Jimmy Campbell (and the rest of the
 *    unused subs). Steve Smith is back, so Spicer is not on Bowlers Anonymous.
 *    James Duffee's a180s are a blind again, outside his average.
 *  - Matt Linan bowled real games (227, 167, 172) after last week's blind.
 *  - Dave Terhune's book of 198 reaches back to his week-6 night, which the
 *    sheet figured on 46 instead of 19: that is why the week-7 standings
 *    only match with bookChanges after week 5.
 *
 * Week 9 notes, from the 11/10 sheet (headed Week 9 of 32, printed 11/13):
 *  - Three subs bowled and each fits the printed team game totals to the pin:
 *    John Brogdon and Bryan Martin for 9 Pin City (Eisel and Aaron Jones out),
 *    and Matthew Spicer for Hookers and Bowl (Jayson Scoggins out). John Hancock
 *    is printed under Bowling Buddies, but the game totals show he bowled for
 *    Team 21 in place of Todd Deluca (Bowling Buddies' four are Porky, Bryant,
 *    Terhune and Lenny), so his line names Team 21.
 *  - Three bowlers are new on their rosters, each on a handicap off the average
 *    they bowled: Benson Colburn (House Hacks), John Brooks (Nutz Out Da Back)
 *    and Avery Rhoden (Ruthless).
 *  - James Duffee bowled real games (279, 173, 199) after three weeks of blind
 *    scores, so his average moves again. Josh Malek is back after a week out.
 *  - The sheet's lane page (Today / Next Week) lists the pairings for the
 *    coming night, not the one just bowled: the week-8 sheet's Today row is
 *    exactly this week's matches.
 *
 * Week 10 notes, from the 11/17 sheet (headed Week 10 of 32, printed 11/21):
 *  - Four subs bowled and each fits the printed team game totals to the pin:
 *    Don Dansby for 9 Pin City (Michael Eisel out), Matthew Spicer for Too Easy
 *    (Mitchell Mayo out), Michael Kimble for Team 21 (Todd Deluca out) and Bryan
 *    Martin for Stars & Strikes (Al Vietor out).
 *  - Three bowlers are printed under their own team but bowled for another, as
 *    John Hancock did last week; only these readings fit both teams' game totals.
 *    Marty Tate bowled for Balls Out (Matt Linan out), Benson Colburn for Nutz Out
 *    Da Back (Briton Helton's team had no fourth) and Avery Rhoden for Team 24
 *    (Michael Shipley and Oliver Lawson out). Their lines name the team they
 *    bowled for; House Hacks, Strike Scratch Fever and Ruthless bowled their other four.
 *  - James Campbell is new on Team 24, handicapped off the 205 he bowled (617 in
 *    3 games), the same way as last week's new bowlers.
 *  - Jason Day bowled a 300 in his second game (203, 300, 258 for 761).
 *  - The sheet's lane page (Today / Next Week) again lists the coming nights:
 *    11/24 and 12/1.
 *
 * Week 11 (11/24) notes: the 11/24 sheet was not to hand, so this night is held as totals.
 *  - Each team's points, scratch pins and handicap pins for the night are what the 12/1
 *    standings hold beyond week 10 and 12/1; the 12 pairings are the previous sheet's "Today"
 *    row (home team first) and every pair's points add to 4. They are in `teamTotals` and the
 *    matches carry their points. There are no team game scores for the night.
 *  - Each bowler's pins and games for the night are what the 12/1 sheet's pins and games hold
 *    beyond week 10 and 12/1, held as pin adjustments (inTeam: the team's figures are the
 *    totals above), so averages and handicaps are right. The one night known first hand is
 *    Steve Smith's 232, 212, 236 for 680, which the sheet's totals gave independently.
 *  - Scott Martin subbed that night (657 over 3 games). Who bowled for which team is not shown.
 *
 * Week 12 notes, from the 12/1 sheet (headed Week 12 of 32, printed 12/2):
 *  - Six subs bowled and each fits the printed team game totals to the pin: Don Dansby for
 *    9 Pin City, Matthew Spicer for NBO, Grant Benton for Armenian Noodle, Michael Kimble for
 *    Ruthless, Bryan Martin for Team 10 and Jason Richards (new, handicapped off the 191 he
 *    bowled) for Stars & Strikes.
 *  - Four bowlers are printed under their own team but bowled for another, and only these
 *    readings fit both teams' game totals: Benson Colburn for Nutz Out Da Back, Avery Rhoden
 *    for Team 10 and John Hancock for Team 21 (as in earlier weeks).
 *  - Steve Smith, James Duffee and Cody LaCroix are on blind scores (ten under average); the
 *    sheet's pins and games show those blinds are not in their averages.
 *  - Hunter Moffitt bowled a 300 (300, 216, 238 for 754).
 *  - The sheet's lane page lists the coming nights: 12/8 (Today) and 12/15 (Next Week).
 *
 * Week 13 notes, from the 12/8 sheet (headed Week 13 of 32, printed 12/12):
 *  - Two subs bowled for 9 Pin City (Michael Eisel and Dale Dutcher out), and both fit the
 *    printed team game totals to the pin: Don Dansby and Jason Richards.
 *  - Seven bowlers are on blind scores (ten under average): Ed Curtis, Jim Sedgwick, James
 *    Gruver, Starr Jensen, Spencer Foutz, Hunter Moffitt and Chris Daughtry. The sheet's pins
 *    and games show none of them is in an average, so they are marked inAverage: false.
 *  - Team 18 is printed as THE REAL THANG from this sheet on.
 *  - Nobody bowled for a team other than their own this week.
 *  - The sheet's lane page lists the coming nights: 12/15 (Today) and 12/22 (Next Week).
 *
 * Week 14 notes, from the 12/15 sheet (headed Week 14 of 32, printed 12/18):
 *  - The sheet's substitutes page was not to hand. Eight slots on six teams were bowled by subs, and each
 *    team's printed game totals and the standings' pins fix what the slot scored, to the pin, and its handicap:
 *      House Hacks      202, 274, 238 (714, handicap 21): John Brogdon, named by the top-scores list.
 *      Bowlers Anonymous  176, 187, 224 (587, handicap 22).
 *      Armenian Noodle  191, 214, 204 (609, handicap 12).
 *      Ruthless         190, 160, 244 (594, handicap 14).
 *      9 Pin City       two subs together: 322, 369, 402 (1093, handicaps 37 between them).
 *      Stars & Strikes  two subs together: 325, 401, 457 (1183, handicaps 74 between them).
 *    Those five are held as unnamed substitutes (off the bowler lists, and with their handicap set to fit),
 *    and the two-sub teams as one line each, because the sheet does not say who bowled or how a pair split.
 *    Their pins and games are not in any average. Replace them when the substitutes page turns up.
 *  - Aaron White (Team 24), James Gruver, James Duffee, Hunter Moffitt and Chris Daughtry are on blinds,
 *    which the sheet's pins and games show are left out of their averages.
 *  - Joe Morgan bowled a 300 (246, 231, 300 for 777).
 *  - The sheet's lane page lists 12/22 (Today). Next Week (12/29) reads "Position Round - Start Lane - 1".
 *
 * Week 15 notes, from the 12/22 sheet (headed Week 15 of 32, printed 12/26):
 *  - Nutz Out Da Back forfeited: the sheet shows 0, 0, 0 for them and Bowling Buddies 4-0. The roster
 *    columns print blind scores for four of their bowlers (Hunter Moffitt, Chris Daughtry, Cameron Compton,
 *    Briton Helton), but the standings' pins did not move, so they are not entered. The match is given as
 *    4-0 outright, because a team with no scores has nothing to score a match from.
 *  - The substitutes page was not to hand again. Seven slots on seven teams were bowled by subs, and each
 *    team's printed game totals and the standings' pins fix what the slot scored, to the pin, and its handicap:
 *      House Hacks        198, 162, 192 (552, handicap 9)
 *      Bowlers Anonymous  133, 213, 168 (514, handicap 22)
 *      We The People      165, 131, 201 (497, handicap 37)
 *      Armenian Noodle    196, 236, 171 (603, handicap 13)
 *      Stars & Strikes    202, 202, 150 (554, handicap 41)
 *      9 Pin City         two subs together: 427, 451, 437 (1315, handicaps 44 between them)
 *      Ruthless           two subs together: 409, 423, 402 (1234, handicaps 48 between them)
 *    All are held as unnamed substitutes (off the bowler lists, with their handicap set to fit), the
 *    two-sub teams as one line each. Their pins and games are not in any average. Replace them when the
 *    substitutes page turns up.
 *  - Blinds left out of averages: James Gruver (a171), James Duffee (a182), Bobby Bryant (a173), Randy
 *    Dockery (a172), Mitchell Mayo (a204), Matt Linan (a177), Sam Hunter (a177), Aaron White (a199).
 *  - Old School set season highs of 1033 for a team scratch game and 1064 with handicap (902, 1064, 878).
 *  - The lane page lists 12/29 (Today) as the Position Round, paired by place (6-19, 24-12, 13-11 ...), and
 *    1/5 (Next Week) as 8-19, 6-17, 4-23 ...
 */
window.LEAGUE_DATA =
{
  "league": {
    "name": "Championship League 2026-27",
    "season": "2026-27",
    "venue": "Leisure Time Bowling",
    "night": "Tuesdays, 6:30 PM",
    "halfLength": 16,
    "positionRounds": [
      16,
      32
    ],
    "offWeeks": [
      {
        "date": "2026-12-29",
        "note": "No bowling — the only scheduled week off."
      }
    ],
    "rollOff": {
      "date": "2027-04-27",
      "teamsPerHalf": 4
    },
    "weeksInSeason": 32
  },
  "scoring": {
    "gamesPerWeek": 3,
    "useHandicap": true,
    "handicapBasis": 220,
    "handicapPercent": 90,
    "establishAfterGames": 12,
    "pointsPerGame": 1,
    "pointsForSeries": 1
  },
  "teams": [
    {
      "id": "t1",
      "name": "Strike Scratch Fever"
    },
    {
      "id": "t2",
      "name": "Warriors"
    },
    {
      "id": "t3",
      "name": "Old School"
    },
    {
      "id": "t4",
      "name": "Team 4"
    },
    {
      "id": "t5",
      "name": "9 Pin City"
    },
    {
      "id": "t6",
      "name": "House Hacks"
    },
    {
      "id": "t7",
      "name": "NBO"
    },
    {
      "id": "t8",
      "name": "Bowlers Anonymous"
    },
    {
      "id": "t9",
      "name": "We Got This"
    },
    {
      "id": "t10",
      "name": "Team 10"
    },
    {
      "id": "t11",
      "name": "We The People"
    },
    {
      "id": "t12",
      "name": "Hookers and Bowl"
    },
    {
      "id": "t13",
      "name": "Armenian Noodle Dippers"
    },
    {
      "id": "t14",
      "name": "Too Easy"
    },
    {
      "id": "t15",
      "name": "Nutz Out Da Back"
    },
    {
      "id": "t16",
      "name": "Balls Out"
    },
    {
      "id": "t17",
      "name": "Ruthless"
    },
    {
      "id": "t18",
      "name": "THE REAL THANG"
    },
    {
      "id": "t19",
      "name": "Big Orange Bowling"
    },
    {
      "id": "t20",
      "name": "Jesse's Gym"
    },
    {
      "id": "t21",
      "name": "Team 21"
    },
    {
      "id": "t22",
      "name": "Bowling Buddies"
    },
    {
      "id": "t23",
      "name": "Stars & Strikes"
    },
    {
      "id": "t24",
      "name": "Team 24"
    }
  ],
  "players": [
    {
      "id": "p1",
      "name": "Ken Grizzard",
      "teamId": "t1",
      "entryAverage": 160,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 477,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p2",
      "name": "Ed Curtis",
      "teamId": "t1",
      "entryAverage": 144,
      "pinAdjustments": [
        {
          "afterWeek": 2,
          "pins": -10,
          "note": "Season pins changed by the league between the week-2 and week-3 sheets; the sheet does not say which game."
        },
        {
          "afterWeek": 10,
          "pins": 471,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p3",
      "name": "Marty Tate",
      "teamId": "t1",
      "entryAverage": 167,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 477,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p4",
      "name": "Rick Goodwin",
      "teamId": "t1",
      "entryAverage": 159,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 465,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p5",
      "name": "Leon Farmer",
      "teamId": "t2",
      "entryAverage": 195,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 559,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p6",
      "name": "Jon Boxwell",
      "teamId": "t2",
      "entryAverage": 186,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 508,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p7",
      "name": "Terry Cranfield",
      "teamId": "t2",
      "entryAverage": 187,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 581,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p8",
      "name": "Tony Bullington",
      "teamId": "t2",
      "entryAverage": 204,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 599,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p9",
      "name": "Toby Crisp",
      "teamId": "t3",
      "entryAverage": 204,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 615,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p10",
      "name": "Wendell Defriece",
      "teamId": "t3",
      "entryAverage": 208,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 678,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p11",
      "name": "Robbie Defriece",
      "teamId": "t3",
      "entryAverage": 205,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 664,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p12",
      "name": "Keith White",
      "teamId": "t3",
      "entryAverage": 226,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 762,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p13",
      "name": "Jason Thompson",
      "teamId": "t4",
      "entryAverage": 160,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 536,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p14",
      "name": "Ben Deloach",
      "teamId": "t4",
      "entryAverage": 230,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 581,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p15",
      "name": "Jason Seda-Haas",
      "teamId": "t4",
      "entryAverage": 188,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 703,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p16",
      "name": "Darius Thompson",
      "teamId": "t4",
      "entryAverage": 252,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 647,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p17",
      "name": "Steven Monroe",
      "teamId": null,
      "entryAverage": 205,
      "substitute": true
    },
    {
      "id": "p18",
      "name": "Aaron Jones",
      "teamId": "t5",
      "entryAverage": 158,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 429,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p19",
      "name": "Dale Dutcher",
      "teamId": "t5",
      "entryAverage": 171
    },
    {
      "id": "p20",
      "name": "Daryl Blair",
      "teamId": "t5",
      "entryAverage": 162,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 477,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p21",
      "name": "Spencer Foutz",
      "teamId": "t6",
      "entryAverage": 209
    },
    {
      "id": "p22",
      "name": "Cam Miller",
      "teamId": "t6",
      "entryAverage": 196,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 655,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p23",
      "name": "Worm Davis",
      "teamId": "t6",
      "entryAverage": 212,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 552,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p24",
      "name": "Alex Davis",
      "teamId": "t6",
      "entryAverage": 225,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 679,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p25",
      "name": "Steve Smith",
      "teamId": "t8",
      "entryAverage": 200
    },
    {
      "id": "p27",
      "name": "Nick Grabe",
      "teamId": "t8",
      "entryAverage": 154
    },
    {
      "id": "p26",
      "name": "Starr Jensen",
      "teamId": "t8",
      "entryAverage": 158,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 408,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p28",
      "name": "Mike Davis",
      "teamId": "t8",
      "entryAverage": 145,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 410,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p30",
      "name": "Davis Segui",
      "teamId": "t7",
      "entryAverage": 180,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 646,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p29",
      "name": "Jim Sedgwick",
      "teamId": "t7",
      "entryAverage": 159,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 440,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p31",
      "name": "James Duffee",
      "teamId": "t7",
      "entryAverage": 186
    },
    {
      "id": "p32",
      "name": "Vacant",
      "teamId": "t7",
      "entryAverage": 120,
      "role": "vacant",
      "placeholder": true
    },
    {
      "id": "p33",
      "name": "Rodney Benefield",
      "teamId": "t9",
      "entryAverage": 173,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 493,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p34",
      "name": "Tim Charleson",
      "teamId": "t9",
      "entryAverage": 176,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 554,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p35",
      "name": "Darrell Smith",
      "teamId": "t9",
      "entryAverage": 188,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 538,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p36",
      "name": "Bobby Bryant",
      "teamId": "t9",
      "entryAverage": 182,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 588,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p37",
      "name": "Jeremy Malek",
      "teamId": "t10",
      "entryAverage": 203,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 617,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p38",
      "name": "Kamus Thompson",
      "teamId": "t10",
      "entryAverage": 195,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 650,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p39",
      "name": "John Jenner",
      "teamId": "t10",
      "entryAverage": 198,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 653,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p40",
      "name": "Derek Banther",
      "teamId": "t10",
      "entryAverage": 206,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 628,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p41",
      "name": "Josh Malek",
      "teamId": "t11",
      "entryAverage": 189
    },
    {
      "id": "p42",
      "name": "Chad Clark",
      "teamId": null,
      "entryAverage": 185,
      "substitute": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 544,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p43",
      "name": "Jimmy Malek",
      "teamId": "t11",
      "entryAverage": 197,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 715,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p44",
      "name": "Josh Bomboy",
      "teamId": "t11",
      "entryAverage": 205,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 644,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p45",
      "name": "Randy Dockery",
      "teamId": "t12",
      "entryAverage": 180
    },
    {
      "id": "p46",
      "name": "Shayne Terry",
      "teamId": "t12",
      "entryAverage": 204,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 607,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p47",
      "name": "Cody LaCroix",
      "teamId": "t12",
      "entryAverage": 194,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 720,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p48",
      "name": "Jayson Scoggins",
      "teamId": "t12",
      "entryAverage": 202,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 668,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p49",
      "name": "Chad Green",
      "teamId": "t13",
      "entryAverage": 206,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 752,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p50",
      "name": "Lynn Collins",
      "teamId": "t13",
      "entryAverage": 208,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 697,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p51",
      "name": "Chris Neal",
      "teamId": "t13",
      "entryAverage": 224,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 664,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p52",
      "name": "Steven Adler",
      "teamId": "t13",
      "entryAverage": 232,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 716,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p53",
      "name": "Yogi Cabrera",
      "teamId": "t14",
      "entryAverage": 171,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 538,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p54",
      "name": "Mitchell Mayo",
      "teamId": "t14",
      "entryAverage": 208,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 641,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p55",
      "name": "Duane Mayo",
      "teamId": "t14",
      "entryAverage": 167,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 562,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p56",
      "name": "Mark Youngblood",
      "teamId": "t14",
      "entryAverage": 200
    },
    {
      "id": "p57",
      "name": "Hunter Moffitt",
      "teamId": "t15",
      "entryAverage": 203
    },
    {
      "id": "p58",
      "name": "Chris Daughtry",
      "teamId": "t15",
      "entryAverage": 217
    },
    {
      "id": "p59",
      "name": "Cameron Compton",
      "teamId": "t15",
      "entryAverage": 210,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 692,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p60",
      "name": "Vacant",
      "teamId": "t15",
      "entryAverage": 120,
      "role": "vacant",
      "placeholder": true
    },
    {
      "id": "p111",
      "name": "Vacant",
      "teamId": "t20",
      "entryAverage": 120,
      "role": "vacant",
      "placeholder": true
    },
    {
      "id": "p61",
      "name": "John Linan",
      "teamId": "t16",
      "entryAverage": 138,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 537,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p62",
      "name": "Stan Stinnett",
      "teamId": "t16",
      "entryAverage": 163,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 527,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p63",
      "name": "Matt Linan",
      "teamId": "t16",
      "entryAverage": 186
    },
    {
      "id": "p64",
      "name": "Stonewall Stinnett",
      "teamId": "t16",
      "entryAverage": 182,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 596,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p65",
      "name": "Hamilton Hickman",
      "teamId": "t17",
      "entryAverage": 172,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 502,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p66",
      "name": "Ken Ellis",
      "teamId": "t17",
      "entryAverage": 163,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 500,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p67",
      "name": "Richard Simpson",
      "teamId": "t17",
      "entryAverage": 181,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 570,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p68",
      "name": "Joey Zinn",
      "teamId": "t17",
      "entryAverage": 178,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 541,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p69",
      "name": "Butch Finkbeiner",
      "teamId": "t18",
      "entryAverage": 134,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 391,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p70",
      "name": "Treifor Grant",
      "teamId": "t18",
      "entryAverage": 133,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 495,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p71",
      "name": "Paul Queen",
      "teamId": "t18",
      "entryAverage": 145,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 452,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p72",
      "name": "Jerry Lance",
      "teamId": "t18",
      "entryAverage": 167,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 410,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p73",
      "name": "Tanner Collins",
      "teamId": "t19",
      "entryAverage": 194,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 648,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p74",
      "name": "Chuck Broesche",
      "teamId": "t19",
      "entryAverage": 135,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 512,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p75",
      "name": "Mark Thompson",
      "teamId": "t19",
      "entryAverage": 208,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 708,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p76",
      "name": "Jared King",
      "teamId": "t19",
      "entryAverage": 203,
      "pinAdjustments": [
        {
          "afterWeek": 2,
          "pins": 33,
          "note": "Season pins changed by the league between the week-2 and week-3 sheets; the sheet does not say which game."
        },
        {
          "afterWeek": 10,
          "pins": 570,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p77",
      "name": "Jesse Cabrera",
      "teamId": "t20",
      "entryAverage": 163,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 467,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p79",
      "name": "Thomas Woody",
      "teamId": "t20",
      "entryAverage": 159,
      "pinAdjustments": [
        {
          "afterWeek": 2,
          "pins": 20,
          "note": "Season pins changed by the league between the week-2 and week-3 sheets; the sheet does not say which game."
        }
      ]
    },
    {
      "id": "p80",
      "name": "Tim Berthianne",
      "teamId": "t20",
      "entryAverage": 199,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 523,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p97",
      "name": "Matthew Spicer",
      "teamId": null,
      "entryAverage": 221,
      "substitute": true
    },
    {
      "id": "p81",
      "name": "Coty Rymer",
      "teamId": "t21",
      "entryAverage": 239
    },
    {
      "id": "p82",
      "name": "Sam Hunter",
      "teamId": "t21",
      "entryAverage": 182,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 514,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p83",
      "name": "Todd Deluca",
      "teamId": "t21",
      "entryAverage": 175,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 542,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p84",
      "name": "John Hancock",
      "teamId": "t22",
      "entryAverage": 215,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 656,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p85",
      "name": "Porky Davis",
      "teamId": "t22",
      "entryAverage": 199
    },
    {
      "id": "p86",
      "name": "Bryant Johns",
      "teamId": "t22",
      "entryAverage": 184,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 602,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p87",
      "name": "Tanner Kincaid",
      "teamId": null,
      "entryAverage": 205,
      "substitute": true
    },
    {
      "id": "p88",
      "name": "Lenny Kersten",
      "teamId": "t22",
      "entryAverage": 203,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 537,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p89",
      "name": "Al Vietor",
      "teamId": "t23",
      "entryAverage": 162
    },
    {
      "id": "p90",
      "name": "Matt Rayfield",
      "teamId": "t23",
      "entryAverage": 130,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 393,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p91",
      "name": "Jimmy Campbell",
      "teamId": "t23",
      "entryAverage": 168,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 535,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p92",
      "name": "Tyler Green",
      "teamId": "t23",
      "entryAverage": 163,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 538,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p93",
      "name": "Aaron White",
      "teamId": "t24",
      "entryAverage": 220,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 627,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p94",
      "name": "Michael Shipley",
      "teamId": "t24",
      "entryAverage": 210,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 720,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p95",
      "name": "Jason Day",
      "teamId": "t24",
      "entryAverage": 220,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 598,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p96",
      "name": "Oliver Lawson",
      "teamId": "t24",
      "entryAverage": 230,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 642,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p98",
      "name": "Paul Presswood",
      "teamId": "t1",
      "entryAverage": 176
    },
    {
      "id": "p99",
      "name": "Wesley Hicks",
      "teamId": "t2",
      "entryAverage": 180,
      "pinAdjustments": [
        {
          "afterWeek": 6,
          "pins": 173,
          "games": 1,
          "inTeam": true,
          "note": "The week-6 sheet left his i173 out of his average; the week-7 sheet has it back in (2088 over 12)."
        }
      ]
    },
    {
      "id": "p100",
      "name": "Grant Benton",
      "teamId": null,
      "entryAverage": 208,
      "substitute": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 642,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p101",
      "name": "James Gruver",
      "teamId": "t7",
      "entryAverage": 189,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 502,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p102",
      "name": "John Smeltzer",
      "teamId": "t11",
      "entryAverage": 184,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 632,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p103",
      "name": "Bill Rogers",
      "teamId": "t18",
      "entryAverage": 162
    },
    {
      "id": "p104",
      "name": "Don Speer",
      "teamId": "t19",
      "entryAverage": 154
    },
    {
      "id": "p105",
      "name": "Joe Morgan",
      "teamId": "t20",
      "entryAverage": 204,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 585,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p106",
      "name": "Matt Clark",
      "teamId": "t21",
      "entryAverage": 146,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 514,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p107",
      "name": "Michael Eisel",
      "teamId": "t5",
      "entryAverage": 193
    },
    {
      "id": "p108",
      "name": "Bryan Martin",
      "teamId": null,
      "entryAverage": 195,
      "substitute": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 594,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p109",
      "name": "Briton Helton",
      "teamId": "t15",
      "entryAverage": 213,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 631,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p110",
      "name": "Jacob Brown",
      "teamId": "t19",
      "entryAverage": 207
    },
    {
      "id": "p112",
      "name": "Don Dansby",
      "teamId": null,
      "entryAverage": 177,
      "substitute": true,
      "noBook": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 604,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p113",
      "name": "Michael Kimble",
      "teamId": null,
      "entryAverage": 218,
      "substitute": true,
      "noBook": true
    },
    {
      "id": "p114",
      "name": "Jaydon Phan",
      "teamId": null,
      "entryAverage": 197,
      "substitute": true,
      "noBook": true
    },
    {
      "id": "p115",
      "name": "Scott Shafer",
      "teamId": "t12",
      "entryAverage": 207,
      "noBook": true
    },
    {
      "id": "p116",
      "name": "Josh Rodda",
      "teamId": "t12",
      "entryAverage": 172,
      "noBook": true
    },
    {
      "id": "p117",
      "name": "Zach Price",
      "teamId": "t13",
      "entryAverage": 208,
      "noBook": true
    },
    {
      "id": "p118",
      "name": "Dave Terhune",
      "teamId": "t22",
      "entryAverage": 168,
      "noBook": true,
      "bookChanges": [
        {
          "afterWeek": 5,
          "average": 198,
          "note": "Joined Bowling Buddies; the league gave him a book of 198, and the week-7 sheet re-figures his week-6 night (and so that night's points) with it."
        }
      ],
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 594,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p119",
      "name": "John Brogdon",
      "teamId": null,
      "entryAverage": 196,
      "substitute": true,
      "noBook": true
    },
    {
      "id": "p120",
      "name": "Keith Jackson",
      "teamId": "t20",
      "entryAverage": 204,
      "noBook": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 593,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p121",
      "name": "Shane Armstrong",
      "teamId": null,
      "entryAverage": 163,
      "substitute": true,
      "noBook": true
    },
    {
      "id": "p122",
      "name": "Benson Colburn",
      "teamId": "t6",
      "entryAverage": 236,
      "noBook": true
    },
    {
      "id": "p123",
      "name": "John Brooks",
      "teamId": "t15",
      "entryAverage": 209,
      "noBook": true
    },
    {
      "id": "p124",
      "name": "Avery Rhoden",
      "teamId": "t17",
      "entryAverage": 240,
      "noBook": true
    },
    {
      "id": "p125",
      "name": "James Campbell",
      "teamId": "t24",
      "entryAverage": 205,
      "noBook": true
    },
    {
      "id": "p126",
      "name": "Scott Martin",
      "teamId": null,
      "entryAverage": 183,
      "substitute": true,
      "pinAdjustments": [
        {
          "afterWeek": 10,
          "pins": 657,
          "games": 3,
          "inTeam": true,
          "note": "Bowled 11/24: pins and games from the 12/1 sheet, game scores not known"
        }
      ]
    },
    {
      "id": "p127",
      "name": "Jason Richards",
      "teamId": null,
      "entryAverage": 191,
      "noBook": true,
      "substitute": true
    },
    {
      "id": "p128",
      "name": "Unnamed substitute (Bowlers Anonymous, 12/15)",
      "teamId": null,
      "entryAverage": 195,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p129",
      "name": "Unnamed substitute (Armenian Noodle, 12/15)",
      "teamId": null,
      "entryAverage": 206,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p130",
      "name": "Unnamed substitute (Ruthless, 12/15)",
      "teamId": null,
      "entryAverage": 204,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p131",
      "name": "Two unnamed substitutes (9 Pin City, 12/15)",
      "teamId": null,
      "entryAverage": 178,
      "substitute": true,
      "placeholder": true,
      "role": "substitute",
      "bowlers": 2
    },
    {
      "id": "p132",
      "name": "Two unnamed substitutes (Stars & Strikes, 12/15)",
      "teamId": null,
      "entryAverage": 137,
      "substitute": true,
      "placeholder": true,
      "role": "substitute",
      "bowlers": 2
    },
    {
      "id": "p133",
      "name": "Unnamed substitute (House Hacks, 12/22)",
      "teamId": null,
      "entryAverage": 210,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p134",
      "name": "Unnamed substitute (Bowlers Anonymous, 12/22)",
      "teamId": null,
      "entryAverage": 195,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p135",
      "name": "Unnamed substitute (We The People, 12/22)",
      "teamId": null,
      "entryAverage": 178,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p136",
      "name": "Unnamed substitute (Armenian Noodle, 12/22)",
      "teamId": null,
      "entryAverage": 205,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p137",
      "name": "Unnamed substitute (Stars & Strikes, 12/22)",
      "teamId": null,
      "entryAverage": 174,
      "substitute": true,
      "placeholder": true,
      "role": "substitute"
    },
    {
      "id": "p138",
      "name": "Two unnamed substitutes (9 Pin City, 12/22)",
      "teamId": null,
      "entryAverage": 171,
      "substitute": true,
      "placeholder": true,
      "role": "substitute",
      "bowlers": 2
    },
    {
      "id": "p139",
      "name": "Two unnamed substitutes (Ruthless, 12/22)",
      "teamId": null,
      "entryAverage": 166,
      "substitute": true,
      "placeholder": true,
      "role": "substitute",
      "bowlers": 2
    }
  ],
  "weeks": [
    {
      "number": 1,
      "date": "2026-09-08",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            177,
            130,
            164
          ]
        },
        {
          "playerId": "p2",
          "games": [
            186,
            123,
            158
          ]
        },
        {
          "playerId": "p3",
          "games": [
            156,
            162,
            163
          ]
        },
        {
          "playerId": "p4",
          "games": [
            160,
            153,
            194
          ]
        },
        {
          "playerId": "p5",
          "games": [
            192,
            160,
            172
          ]
        },
        {
          "playerId": "p6",
          "games": [
            195,
            160,
            190
          ]
        },
        {
          "playerId": "p7",
          "games": [
            151,
            151,
            190
          ]
        },
        {
          "playerId": "p8",
          "games": [
            190,
            203,
            198
          ]
        },
        {
          "playerId": "p9",
          "games": [
            204,
            189,
            159
          ]
        },
        {
          "playerId": "p10",
          "games": [
            225,
            182,
            183
          ]
        },
        {
          "playerId": "p11",
          "games": [
            205,
            205,
            181
          ]
        },
        {
          "playerId": "p12",
          "games": [
            191,
            248,
            237
          ]
        },
        {
          "playerId": "p13",
          "games": [
            146,
            154,
            123
          ]
        },
        {
          "playerId": "p14",
          "games": [
            198,
            268,
            268
          ]
        },
        {
          "playerId": "p15",
          "games": [
            170,
            223,
            170
          ]
        },
        {
          "playerId": "p16",
          "games": [
            249,
            213,
            266
          ]
        },
        {
          "playerId": "p17",
          "games": [
            258,
            163,
            243
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p18",
          "games": [
            160,
            115,
            170
          ]
        },
        {
          "playerId": "p19",
          "games": [
            199,
            190,
            172
          ]
        },
        {
          "playerId": "p20",
          "games": [
            149,
            191,
            153
          ]
        },
        {
          "playerId": "p21",
          "games": [
            289,
            214,
            279
          ]
        },
        {
          "playerId": "p22",
          "games": [
            236,
            220,
            236
          ]
        },
        {
          "playerId": "p23",
          "games": [
            192,
            182,
            169
          ]
        },
        {
          "playerId": "p24",
          "games": [
            214,
            247,
            210
          ]
        },
        {
          "playerId": "p25",
          "games": [
            204,
            178,
            193
          ]
        },
        {
          "playerId": "p27",
          "games": [
            176,
            148,
            152
          ]
        },
        {
          "playerId": "p26",
          "games": [
            161,
            153,
            148
          ]
        },
        {
          "playerId": "p28",
          "games": [
            132,
            158,
            139
          ]
        },
        {
          "playerId": "p30",
          "games": [
            133,
            139,
            189
          ]
        },
        {
          "playerId": "p29",
          "games": [
            168,
            191,
            157
          ]
        },
        {
          "playerId": "p31",
          "games": [
            203,
            214,
            191
          ]
        },
        {
          "playerId": "p32",
          "games": [
            120,
            120,
            120
          ]
        },
        {
          "playerId": "p33",
          "games": [
            169,
            139,
            191
          ]
        },
        {
          "playerId": "p34",
          "games": [
            172,
            166,
            226
          ]
        },
        {
          "playerId": "p35",
          "games": [
            197,
            217,
            190
          ]
        },
        {
          "playerId": "p36",
          "games": [
            179,
            130,
            191
          ]
        },
        {
          "playerId": "p37",
          "games": [
            201,
            190,
            201
          ]
        },
        {
          "playerId": "p38",
          "games": [
            217,
            207,
            218
          ]
        },
        {
          "playerId": "p39",
          "games": [
            222,
            139,
            200
          ]
        },
        {
          "playerId": "p40",
          "games": [
            181,
            201,
            208
          ]
        },
        {
          "playerId": "p41",
          "games": [
            167,
            184,
            139
          ]
        },
        {
          "playerId": "p42",
          "games": [
            179,
            170,
            194
          ],
          "teamId": "t11"
        },
        {
          "playerId": "p43",
          "games": [
            144,
            200,
            173
          ]
        },
        {
          "playerId": "p44",
          "games": [
            216,
            194,
            205
          ]
        },
        {
          "playerId": "p45",
          "games": [
            168,
            199,
            180
          ]
        },
        {
          "playerId": "p46",
          "games": [
            192,
            178,
            194
          ]
        },
        {
          "playerId": "p47",
          "games": [
            185,
            186,
            236
          ]
        },
        {
          "playerId": "p48",
          "games": [
            178,
            151,
            214
          ]
        },
        {
          "playerId": "p49",
          "games": [
            217,
            199,
            205
          ]
        },
        {
          "playerId": "p50",
          "games": [
            190,
            157,
            199
          ]
        },
        {
          "playerId": "p51",
          "games": [
            213,
            222,
            177
          ]
        },
        {
          "playerId": "p52",
          "games": [
            200,
            247,
            216
          ]
        },
        {
          "playerId": "p53",
          "games": [
            165,
            177,
            130
          ]
        },
        {
          "playerId": "p54",
          "games": [
            178,
            216,
            233
          ]
        },
        {
          "playerId": "p55",
          "games": [
            114,
            154,
            181
          ]
        },
        {
          "playerId": "p56",
          "games": [
            169,
            203,
            174
          ]
        },
        {
          "playerId": "p57",
          "games": [
            182,
            186,
            243
          ]
        },
        {
          "playerId": "p58",
          "games": [
            237,
            191,
            224
          ]
        },
        {
          "playerId": "p59",
          "games": [
            226,
            232,
            182
          ]
        },
        {
          "playerId": "p60",
          "games": [
            120,
            120,
            120
          ]
        },
        {
          "playerId": "p61",
          "games": [
            181,
            134,
            159
          ]
        },
        {
          "playerId": "p62",
          "games": [
            137,
            182,
            188
          ]
        },
        {
          "playerId": "p63",
          "games": [
            189,
            236,
            170
          ]
        },
        {
          "playerId": "p64",
          "games": [
            182,
            195,
            170
          ]
        },
        {
          "playerId": "p65",
          "games": [
            164,
            167,
            224
          ]
        },
        {
          "playerId": "p66",
          "games": [
            166,
            170,
            202
          ]
        },
        {
          "playerId": "p67",
          "games": [
            199,
            155,
            202
          ]
        },
        {
          "playerId": "p68",
          "games": [
            192,
            225,
            168
          ]
        },
        {
          "playerId": "p69",
          "games": [
            186,
            171,
            125
          ]
        },
        {
          "playerId": "p70",
          "games": [
            116,
            153,
            168
          ]
        },
        {
          "playerId": "p71",
          "games": [
            170,
            125,
            144
          ]
        },
        {
          "playerId": "p72",
          "games": [
            149,
            183,
            170
          ]
        },
        {
          "playerId": "p73",
          "games": [
            254,
            212,
            160
          ]
        },
        {
          "playerId": "p74",
          "games": [
            114,
            124,
            168
          ]
        },
        {
          "playerId": "p75",
          "games": [
            206,
            203,
            193
          ]
        },
        {
          "playerId": "p76",
          "games": [
            203,
            245,
            197
          ]
        },
        {
          "playerId": "p77",
          "games": [
            169,
            147,
            169
          ]
        },
        {
          "playerId": "p79",
          "games": [
            135,
            135,
            148
          ]
        },
        {
          "playerId": "p80",
          "games": [
            217,
            194,
            187
          ]
        },
        {
          "playerId": "p111",
          "games": [
            120,
            120,
            120
          ]
        },
        {
          "playerId": "p81",
          "games": [
            231,
            245,
            167
          ]
        },
        {
          "playerId": "p82",
          "games": [
            134,
            196,
            178
          ]
        },
        {
          "playerId": "p83",
          "games": [
            189,
            202,
            172
          ]
        },
        {
          "playerId": "p84",
          "games": [
            245,
            287,
            194
          ],
          "teamId": "t21"
        },
        {
          "playerId": "p85",
          "games": [
            227,
            150,
            194
          ]
        },
        {
          "playerId": "p86",
          "games": [
            178,
            191,
            183
          ]
        },
        {
          "playerId": "p87",
          "games": [
            165,
            178,
            237
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p88",
          "games": [
            159,
            211,
            212
          ]
        },
        {
          "playerId": "p89",
          "games": [
            136,
            122,
            174
          ]
        },
        {
          "playerId": "p90",
          "games": [
            144,
            132,
            131
          ]
        },
        {
          "playerId": "p91",
          "games": [
            180,
            177,
            184
          ]
        },
        {
          "playerId": "p92",
          "games": [
            164,
            191,
            182
          ]
        },
        {
          "playerId": "p93",
          "games": [
            210,
            210,
            210
          ],
          "blind": true
        },
        {
          "playerId": "p94",
          "games": [
            193,
            174,
            211
          ]
        },
        {
          "playerId": "p95",
          "games": [
            210,
            210,
            210
          ],
          "blind": true
        },
        {
          "playerId": "p96",
          "games": [
            258,
            182,
            243
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t1",
          "awayTeamId": "t2",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t4",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t6",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t8",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t10",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t12",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t14",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t16",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t18",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t20",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t22",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t24",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 2,
      "date": "2026-09-15",
      "scores": [
        {
          "playerId": "p2",
          "games": [
            191,
            163,
            137
          ]
        },
        {
          "playerId": "p3",
          "games": [
            137,
            204,
            147
          ]
        },
        {
          "playerId": "p4",
          "games": [
            146,
            155,
            160
          ]
        },
        {
          "playerId": "p98",
          "games": [
            184,
            190,
            157
          ]
        },
        {
          "playerId": "p5",
          "games": [
            166,
            212,
            155
          ]
        },
        {
          "playerId": "p6",
          "games": [
            184,
            179,
            150
          ]
        },
        {
          "playerId": "p7",
          "games": [
            194,
            168,
            150
          ]
        },
        {
          "playerId": "p99",
          "games": [
            148,
            128,
            179
          ]
        },
        {
          "playerId": "p10",
          "games": [
            199,
            180,
            247
          ]
        },
        {
          "playerId": "p11",
          "games": [
            236,
            221,
            166
          ]
        },
        {
          "playerId": "p12",
          "games": [
            248,
            178,
            236
          ]
        },
        {
          "playerId": "p100",
          "games": [
            213,
            191,
            244
          ],
          "teamId": "t3"
        },
        {
          "playerId": "p13",
          "games": [
            161,
            186,
            194
          ]
        },
        {
          "playerId": "p14",
          "games": [
            267,
            185,
            196
          ]
        },
        {
          "playerId": "p15",
          "games": [
            180,
            193,
            193
          ]
        },
        {
          "playerId": "p16",
          "games": [
            279,
            226,
            279
          ]
        },
        {
          "playerId": "p18",
          "games": [
            148,
            136,
            157
          ]
        },
        {
          "playerId": "p19",
          "games": [
            166,
            172,
            182
          ]
        },
        {
          "playerId": "p20",
          "games": [
            190,
            160,
            136
          ]
        },
        {
          "playerId": "p21",
          "games": [
            233,
            180,
            187
          ]
        },
        {
          "playerId": "p22",
          "games": [
            215,
            189,
            211
          ]
        },
        {
          "playerId": "p23",
          "games": [
            182,
            223,
            242
          ]
        },
        {
          "playerId": "p24",
          "games": [
            254,
            267,
            258
          ]
        },
        {
          "playerId": "p29",
          "games": [
            134,
            117,
            156
          ]
        },
        {
          "playerId": "p30",
          "games": [
            202,
            226,
            222
          ]
        },
        {
          "playerId": "p31",
          "games": [
            151,
            233,
            189
          ]
        },
        {
          "playerId": "p101",
          "games": [
            211,
            163,
            242
          ]
        },
        {
          "playerId": "p25",
          "games": [
            222,
            181,
            222
          ]
        },
        {
          "playerId": "p27",
          "games": [
            125,
            162,
            165
          ]
        },
        {
          "playerId": "p26",
          "games": [
            148,
            156,
            187
          ]
        },
        {
          "playerId": "p28",
          "games": [
            147,
            141,
            156
          ]
        },
        {
          "playerId": "p33",
          "games": [
            178,
            161,
            161
          ]
        },
        {
          "playerId": "p34",
          "games": [
            142,
            156,
            194
          ]
        },
        {
          "playerId": "p35",
          "games": [
            216,
            195,
            198
          ]
        },
        {
          "playerId": "p36",
          "games": [
            170,
            169,
            189
          ]
        },
        {
          "playerId": "p37",
          "games": [
            169,
            213,
            225
          ]
        },
        {
          "playerId": "p38",
          "games": [
            185,
            185,
            185
          ],
          "blind": true
        },
        {
          "playerId": "p39",
          "games": [
            173,
            190,
            160
          ]
        },
        {
          "playerId": "p40",
          "games": [
            255,
            210,
            200
          ]
        },
        {
          "playerId": "p41",
          "games": [
            188,
            226,
            218
          ]
        },
        {
          "playerId": "p43",
          "games": [
            181,
            201,
            213
          ]
        },
        {
          "playerId": "p44",
          "games": [
            211,
            182,
            211
          ]
        },
        {
          "playerId": "p102",
          "games": [
            205,
            201,
            187
          ]
        },
        {
          "playerId": "p45",
          "games": [
            189,
            235,
            179
          ]
        },
        {
          "playerId": "p46",
          "games": [
            247,
            207,
            210
          ]
        },
        {
          "playerId": "p47",
          "games": [
            245,
            203,
            179
          ]
        },
        {
          "playerId": "p48",
          "games": [
            216,
            189,
            149
          ]
        },
        {
          "playerId": "p49",
          "games": [
            238,
            208,
            215
          ]
        },
        {
          "playerId": "p50",
          "games": [
            256,
            216,
            195
          ]
        },
        {
          "playerId": "p51",
          "games": [
            203,
            193,
            224
          ]
        },
        {
          "playerId": "p52",
          "games": [
            206,
            229,
            204
          ]
        },
        {
          "playerId": "p53",
          "games": [
            170,
            159,
            159
          ]
        },
        {
          "playerId": "p54",
          "games": [
            209,
            205,
            222
          ]
        },
        {
          "playerId": "p55",
          "games": [
            157,
            149,
            158
          ]
        },
        {
          "playerId": "p56",
          "games": [
            218,
            246,
            180
          ]
        },
        {
          "playerId": "p57",
          "games": [
            247,
            213,
            191
          ]
        },
        {
          "playerId": "p58",
          "games": [
            225,
            226,
            201
          ]
        },
        {
          "playerId": "p59",
          "games": [
            198,
            220,
            201
          ]
        },
        {
          "playerId": "p60",
          "games": [
            120,
            120,
            120
          ]
        },
        {
          "playerId": "p61",
          "games": [
            138,
            110,
            125
          ]
        },
        {
          "playerId": "p62",
          "games": [
            137,
            181,
            150
          ]
        },
        {
          "playerId": "p63",
          "games": [
            181,
            198,
            215
          ]
        },
        {
          "playerId": "p64",
          "games": [
            220,
            194,
            199
          ]
        },
        {
          "playerId": "p65",
          "games": [
            142,
            165,
            158
          ]
        },
        {
          "playerId": "p66",
          "games": [
            151,
            224,
            162
          ]
        },
        {
          "playerId": "p67",
          "games": [
            185,
            182,
            173
          ]
        },
        {
          "playerId": "p68",
          "games": [
            178,
            147,
            214
          ]
        },
        {
          "playerId": "p69",
          "games": [
            145,
            123,
            123
          ]
        },
        {
          "playerId": "p70",
          "games": [
            137,
            185,
            144
          ]
        },
        {
          "playerId": "p71",
          "games": [
            153,
            179,
            145
          ]
        },
        {
          "playerId": "p103",
          "games": [
            153,
            153,
            173
          ]
        },
        {
          "playerId": "p74",
          "games": [
            168,
            159,
            186
          ]
        },
        {
          "playerId": "p75",
          "games": [
            199,
            162,
            233
          ]
        },
        {
          "playerId": "p76",
          "games": [
            262,
            234,
            233
          ]
        },
        {
          "playerId": "p104",
          "games": [
            139,
            155,
            168
          ],
          "teamId": "t19"
        },
        {
          "playerId": "p77",
          "games": [
            150,
            180,
            123
          ]
        },
        {
          "playerId": "p79",
          "games": [
            162,
            130,
            148
          ]
        },
        {
          "playerId": "p80",
          "games": [
            161,
            192,
            190
          ]
        },
        {
          "playerId": "p105",
          "games": [
            186,
            245,
            181
          ]
        },
        {
          "playerId": "p81",
          "games": [
            245,
            224,
            268
          ]
        },
        {
          "playerId": "p82",
          "games": [
            141,
            218,
            158
          ]
        },
        {
          "playerId": "p83",
          "games": [
            143,
            170,
            178
          ]
        },
        {
          "playerId": "p106",
          "games": [
            180,
            163,
            97
          ]
        },
        {
          "playerId": "p84",
          "games": [
            259,
            248,
            190
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p85",
          "games": [
            194,
            221,
            216
          ]
        },
        {
          "playerId": "p86",
          "games": [
            156,
            189,
            224
          ]
        },
        {
          "playerId": "p88",
          "games": [
            162,
            204,
            192
          ]
        },
        {
          "playerId": "p89",
          "games": [
            118,
            149,
            143
          ]
        },
        {
          "playerId": "p90",
          "games": [
            123,
            166,
            128
          ]
        },
        {
          "playerId": "p91",
          "games": [
            156,
            188,
            134
          ]
        },
        {
          "playerId": "p92",
          "games": [
            129,
            176,
            121
          ]
        },
        {
          "playerId": "p93",
          "games": [
            246,
            192,
            213
          ]
        },
        {
          "playerId": "p95",
          "games": [
            222,
            259,
            218
          ]
        },
        {
          "playerId": "p94",
          "games": [
            214,
            278,
            267
          ]
        },
        {
          "playerId": "p96",
          "games": [
            220,
            220,
            220
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p97",
          "teamId": "t5",
          "games": [
            214,
            204,
            189
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t7",
          "awayTeamId": "t6",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t8",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t2",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t4",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t14",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t16",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t10",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t12",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t22",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t24",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t18",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t20",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 3,
      "date": "2026-09-22",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            132,
            159,
            153
          ]
        },
        {
          "playerId": "p3",
          "games": [
            201,
            167,
            167
          ]
        },
        {
          "playerId": "p4",
          "games": [
            144,
            169,
            131
          ]
        },
        {
          "playerId": "p98",
          "games": [
            158,
            178,
            190
          ]
        },
        {
          "playerId": "p5",
          "games": [
            245,
            246,
            182
          ]
        },
        {
          "playerId": "p6",
          "games": [
            209,
            196,
            164
          ]
        },
        {
          "playerId": "p8",
          "games": [
            234,
            237,
            206
          ]
        },
        {
          "playerId": "p99",
          "games": [
            173,
            241,
            170
          ]
        },
        {
          "playerId": "p9",
          "games": [
            192,
            212,
            204
          ]
        },
        {
          "playerId": "p10",
          "games": [
            204,
            225,
            217
          ]
        },
        {
          "playerId": "p11",
          "games": [
            206,
            182,
            220
          ]
        },
        {
          "playerId": "p12",
          "games": [
            207,
            189,
            221
          ]
        },
        {
          "playerId": "p13",
          "games": [
            151,
            169,
            144
          ]
        },
        {
          "playerId": "p14",
          "games": [
            187,
            191,
            225
          ]
        },
        {
          "playerId": "p15",
          "games": [
            192,
            183,
            157
          ]
        },
        {
          "playerId": "p16",
          "games": [
            233,
            261,
            206
          ]
        },
        {
          "playerId": "p18",
          "games": [
            142,
            141,
            140
          ]
        },
        {
          "playerId": "p19",
          "games": [
            146,
            166,
            120
          ]
        },
        {
          "playerId": "p20",
          "games": [
            174,
            176,
            172
          ]
        },
        {
          "playerId": "p107",
          "games": [
            199,
            189,
            234
          ]
        },
        {
          "playerId": "p21",
          "games": [
            216,
            232,
            202
          ]
        },
        {
          "playerId": "p22",
          "games": [
            157,
            201,
            178
          ]
        },
        {
          "playerId": "p23",
          "games": [
            211,
            234,
            197
          ]
        },
        {
          "playerId": "p24",
          "games": [
            218,
            240,
            234
          ]
        },
        {
          "playerId": "p30",
          "games": [
            200,
            236,
            231
          ]
        },
        {
          "playerId": "p29",
          "games": [
            145,
            168,
            124
          ]
        },
        {
          "playerId": "p31",
          "games": [
            149,
            248,
            214
          ]
        },
        {
          "playerId": "p101",
          "games": [
            161,
            171,
            203
          ]
        },
        {
          "playerId": "p25",
          "games": [
            202,
            235,
            179
          ]
        },
        {
          "playerId": "p27",
          "games": [
            195,
            179,
            163
          ]
        },
        {
          "playerId": "p28",
          "games": [
            103,
            104,
            118
          ]
        },
        {
          "playerId": "p26",
          "games": [
            143,
            169,
            180
          ]
        },
        {
          "playerId": "p33",
          "games": [
            195,
            153,
            166
          ]
        },
        {
          "playerId": "p34",
          "games": [
            200,
            192,
            223
          ]
        },
        {
          "playerId": "p35",
          "games": [
            180,
            198,
            196
          ]
        },
        {
          "playerId": "p37",
          "games": [
            214,
            224,
            227
          ]
        },
        {
          "playerId": "p39",
          "games": [
            205,
            235,
            206
          ]
        },
        {
          "playerId": "p40",
          "games": [
            170,
            182,
            211
          ]
        },
        {
          "playerId": "p108",
          "games": [
            215,
            267,
            245
          ],
          "teamId": "t10"
        },
        {
          "playerId": "p42",
          "games": [
            186,
            166,
            193
          ],
          "teamId": "t11"
        },
        {
          "playerId": "p43",
          "games": [
            203,
            187,
            180
          ]
        },
        {
          "playerId": "p44",
          "games": [
            155,
            206,
            177
          ]
        },
        {
          "playerId": "p102",
          "games": [
            234,
            196,
            148
          ]
        },
        {
          "playerId": "p45",
          "games": [
            168,
            170,
            154
          ]
        },
        {
          "playerId": "p47",
          "games": [
            139,
            201,
            230
          ]
        },
        {
          "playerId": "p48",
          "games": [
            246,
            213,
            211
          ]
        },
        {
          "playerId": "p49",
          "games": [
            233,
            193,
            216
          ]
        },
        {
          "playerId": "p50",
          "games": [
            217,
            146,
            202
          ]
        },
        {
          "playerId": "p51",
          "games": [
            212,
            224,
            234
          ]
        },
        {
          "playerId": "p53",
          "games": [
            200,
            135,
            204
          ]
        },
        {
          "playerId": "p54",
          "games": [
            236,
            182,
            226
          ]
        },
        {
          "playerId": "p55",
          "games": [
            139,
            196,
            190
          ]
        },
        {
          "playerId": "p56",
          "games": [
            246,
            227,
            241
          ]
        },
        {
          "playerId": "p57",
          "games": [
            181,
            148,
            252
          ]
        },
        {
          "playerId": "p58",
          "games": [
            200,
            197,
            188
          ]
        },
        {
          "playerId": "p59",
          "games": [
            215,
            211,
            248
          ]
        },
        {
          "playerId": "p109",
          "games": [
            177,
            279,
            172
          ]
        },
        {
          "playerId": "p61",
          "games": [
            145,
            126,
            126
          ]
        },
        {
          "playerId": "p62",
          "games": [
            171,
            161,
            136
          ]
        },
        {
          "playerId": "p63",
          "games": [
            192,
            169,
            158
          ]
        },
        {
          "playerId": "p64",
          "games": [
            206,
            204,
            246
          ]
        },
        {
          "playerId": "p65",
          "games": [
            165,
            169,
            196
          ]
        },
        {
          "playerId": "p66",
          "games": [
            146,
            127,
            179
          ]
        },
        {
          "playerId": "p67",
          "games": [
            171,
            171,
            211
          ]
        },
        {
          "playerId": "p68",
          "games": [
            179,
            164,
            161
          ]
        },
        {
          "playerId": "p69",
          "games": [
            93,
            131,
            96
          ]
        },
        {
          "playerId": "p70",
          "games": [
            160,
            181,
            144
          ]
        },
        {
          "playerId": "p71",
          "games": [
            130,
            168,
            138
          ]
        },
        {
          "playerId": "p103",
          "games": [
            175,
            151,
            140
          ]
        },
        {
          "playerId": "p73",
          "games": [
            186,
            207,
            189
          ]
        },
        {
          "playerId": "p74",
          "games": [
            157,
            148,
            143
          ]
        },
        {
          "playerId": "p75",
          "games": [
            215,
            200,
            197
          ]
        },
        {
          "playerId": "p110",
          "games": [
            279,
            256,
            194
          ]
        },
        {
          "playerId": "p77",
          "games": [
            161,
            178,
            142
          ]
        },
        {
          "playerId": "p79",
          "games": [
            158,
            133,
            184
          ]
        },
        {
          "playerId": "p80",
          "games": [
            196,
            172,
            200
          ]
        },
        {
          "playerId": "p105",
          "games": [
            194,
            179,
            177
          ]
        },
        {
          "playerId": "p81",
          "games": [
            202,
            259,
            218
          ]
        },
        {
          "playerId": "p82",
          "games": [
            170,
            199,
            216
          ]
        },
        {
          "playerId": "p83",
          "games": [
            139,
            245,
            214
          ]
        },
        {
          "playerId": "p106",
          "games": [
            202,
            259,
            218
          ]
        },
        {
          "playerId": "p85",
          "games": [
            199,
            179,
            258
          ]
        },
        {
          "playerId": "p86",
          "games": [
            197,
            203,
            183
          ]
        },
        {
          "playerId": "p88",
          "games": [
            223,
            202,
            193
          ]
        },
        {
          "playerId": "p89",
          "games": [
            198,
            178,
            131
          ]
        },
        {
          "playerId": "p90",
          "games": [
            147,
            163,
            154
          ]
        },
        {
          "playerId": "p91",
          "games": [
            193,
            151,
            187
          ]
        },
        {
          "playerId": "p92",
          "games": [
            146,
            174,
            180
          ]
        },
        {
          "playerId": "p94",
          "games": [
            249,
            235,
            246
          ]
        },
        {
          "playerId": "p96",
          "games": [
            235,
            199,
            242
          ]
        },
        {
          "playerId": "p93",
          "games": [
            215,
            179,
            289
          ]
        },
        {
          "playerId": "p95",
          "games": [
            218,
            256,
            226
          ]
        },
        {
          "playerId": "p36",
          "games": [
            172,
            172,
            172
          ],
          "blind": true
        },
        {
          "playerId": "p46",
          "games": [
            194,
            194,
            194
          ],
          "blind": true
        },
        {
          "playerId": "p52",
          "games": [
            222,
            222,
            222
          ],
          "blind": true
        },
        {
          "playerId": "p97",
          "games": [
            236,
            243,
            215
          ],
          "teamId": "t22"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t3",
          "awayTeamId": "t8",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t6",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t4",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t2",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t16",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t14",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t12",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t10",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t24",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t22",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t20",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t18",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 4,
      "date": "2026-09-29",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            196,
            168,
            177
          ]
        },
        {
          "playerId": "p2",
          "games": [
            147,
            140,
            169
          ]
        },
        {
          "playerId": "p3",
          "games": [
            170,
            175,
            177
          ]
        },
        {
          "playerId": "p98",
          "games": [
            173,
            180,
            213
          ]
        },
        {
          "playerId": "p5",
          "games": [
            218,
            244,
            158
          ]
        },
        {
          "playerId": "p6",
          "games": [
            194,
            167,
            159
          ]
        },
        {
          "playerId": "p7",
          "games": [
            183,
            190,
            166
          ]
        },
        {
          "playerId": "p99",
          "games": [
            154,
            201,
            174
          ]
        },
        {
          "playerId": "p9",
          "games": [
            248,
            232,
            258
          ]
        },
        {
          "playerId": "p10",
          "games": [
            192,
            258,
            199
          ]
        },
        {
          "playerId": "p11",
          "games": [
            188,
            234,
            230
          ]
        },
        {
          "playerId": "p13",
          "games": [
            168,
            137,
            177
          ]
        },
        {
          "playerId": "p14",
          "games": [
            183,
            208,
            223
          ]
        },
        {
          "playerId": "p15",
          "games": [
            178,
            178,
            178
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p16",
          "games": [
            247,
            236,
            228
          ]
        },
        {
          "playerId": "p18",
          "games": [
            112,
            124,
            131
          ]
        },
        {
          "playerId": "p19",
          "games": [
            147,
            193,
            178
          ]
        },
        {
          "playerId": "p20",
          "games": [
            187,
            200,
            116
          ]
        },
        {
          "playerId": "p21",
          "games": [
            225,
            278,
            260
          ]
        },
        {
          "playerId": "p22",
          "games": [
            216,
            244,
            216
          ]
        },
        {
          "playerId": "p23",
          "games": [
            191,
            217,
            203
          ]
        },
        {
          "playerId": "p24",
          "games": [
            185,
            269,
            268
          ]
        },
        {
          "playerId": "p30",
          "games": [
            204,
            232,
            223
          ]
        },
        {
          "playerId": "p29",
          "games": [
            131,
            175,
            167
          ]
        },
        {
          "playerId": "p31",
          "games": [
            176,
            176,
            176
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p101",
          "games": [
            179,
            179,
            179
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p25",
          "games": [
            214,
            199,
            139
          ]
        },
        {
          "playerId": "p27",
          "games": [
            154,
            207,
            146
          ]
        },
        {
          "playerId": "p28",
          "games": [
            134,
            147,
            144
          ]
        },
        {
          "playerId": "p26",
          "games": [
            148,
            151,
            147
          ]
        },
        {
          "playerId": "p33",
          "games": [
            181,
            162,
            157
          ]
        },
        {
          "playerId": "p34",
          "games": [
            184,
            208,
            131
          ]
        },
        {
          "playerId": "p35",
          "games": [
            153,
            185,
            223
          ]
        },
        {
          "playerId": "p36",
          "games": [
            185,
            197,
            160
          ]
        },
        {
          "playerId": "p37",
          "games": [
            193,
            193,
            198
          ]
        },
        {
          "playerId": "p38",
          "games": [
            245,
            172,
            202
          ]
        },
        {
          "playerId": "p39",
          "games": [
            225,
            154,
            188
          ]
        },
        {
          "playerId": "p40",
          "games": [
            277,
            201,
            171
          ]
        },
        {
          "playerId": "p44",
          "games": [
            237,
            213,
            212
          ]
        },
        {
          "playerId": "p41",
          "games": [
            169,
            200,
            158
          ]
        },
        {
          "playerId": "p43",
          "games": [
            217,
            199,
            235
          ]
        },
        {
          "playerId": "p102",
          "games": [
            236,
            181,
            155
          ]
        },
        {
          "playerId": "p45",
          "games": [
            183,
            184,
            165
          ]
        },
        {
          "playerId": "p47",
          "games": [
            215,
            215,
            242
          ]
        },
        {
          "playerId": "p48",
          "games": [
            226,
            220,
            279
          ]
        },
        {
          "playerId": "p46",
          "games": [
            184,
            240,
            246
          ]
        },
        {
          "playerId": "p49",
          "games": [
            244,
            211,
            216
          ]
        },
        {
          "playerId": "p50",
          "games": [
            206,
            202,
            220
          ]
        },
        {
          "playerId": "p51",
          "games": [
            238,
            245,
            289
          ]
        },
        {
          "playerId": "p52",
          "games": [
            279,
            237,
            197
          ]
        },
        {
          "playerId": "p53",
          "games": [
            189,
            138,
            139
          ]
        },
        {
          "playerId": "p54",
          "games": [
            212,
            229,
            183
          ]
        },
        {
          "playerId": "p55",
          "games": [
            176,
            150,
            178
          ]
        },
        {
          "playerId": "p56",
          "games": [
            217,
            216,
            224
          ]
        },
        {
          "playerId": "p57",
          "games": [
            243,
            171,
            220
          ]
        },
        {
          "playerId": "p58",
          "games": [
            210,
            246,
            246
          ]
        },
        {
          "playerId": "p59",
          "games": [
            217,
            185,
            181
          ]
        },
        {
          "playerId": "p61",
          "games": [
            155,
            192,
            142
          ]
        },
        {
          "playerId": "p62",
          "games": [
            187,
            168,
            200
          ]
        },
        {
          "playerId": "p63",
          "games": [
            214,
            200,
            173
          ]
        },
        {
          "playerId": "p64",
          "games": [
            166,
            186,
            222
          ]
        },
        {
          "playerId": "p65",
          "games": [
            212,
            190,
            165
          ]
        },
        {
          "playerId": "p66",
          "games": [
            142,
            126,
            131
          ]
        },
        {
          "playerId": "p68",
          "games": [
            185,
            170,
            193
          ]
        },
        {
          "playerId": "p69",
          "games": [
            143,
            129,
            115
          ]
        },
        {
          "playerId": "p70",
          "games": [
            107,
            144,
            146
          ]
        },
        {
          "playerId": "p71",
          "games": [
            126,
            122,
            129
          ]
        },
        {
          "playerId": "p72",
          "games": [
            117,
            164,
            189
          ]
        },
        {
          "playerId": "p73",
          "games": [
            157,
            178,
            177
          ]
        },
        {
          "playerId": "p74",
          "games": [
            154,
            184,
            188
          ]
        },
        {
          "playerId": "p75",
          "games": [
            234,
            160,
            207
          ]
        },
        {
          "playerId": "p76",
          "games": [
            238,
            217,
            210
          ]
        },
        {
          "playerId": "p77",
          "games": [
            213,
            181,
            168
          ]
        },
        {
          "playerId": "p79",
          "games": [
            177,
            207,
            155
          ]
        },
        {
          "playerId": "p80",
          "games": [
            171,
            169,
            170
          ]
        },
        {
          "playerId": "p105",
          "games": [
            258,
            177,
            177
          ]
        },
        {
          "playerId": "p81",
          "games": [
            235,
            184,
            244
          ]
        },
        {
          "playerId": "p82",
          "games": [
            163,
            254,
            244
          ]
        },
        {
          "playerId": "p83",
          "games": [
            243,
            181,
            150
          ]
        },
        {
          "playerId": "p106",
          "games": [
            120,
            155,
            156
          ]
        },
        {
          "playerId": "p85",
          "games": [
            200,
            222,
            227
          ]
        },
        {
          "playerId": "p86",
          "games": [
            170,
            254,
            168
          ]
        },
        {
          "playerId": "p88",
          "games": [
            245,
            182,
            169
          ]
        },
        {
          "playerId": "p89",
          "games": [
            146,
            142,
            190
          ]
        },
        {
          "playerId": "p90",
          "games": [
            100,
            90,
            94
          ]
        },
        {
          "playerId": "p91",
          "games": [
            150,
            140,
            127
          ]
        },
        {
          "playerId": "p92",
          "games": [
            175,
            94,
            171
          ]
        },
        {
          "playerId": "p94",
          "games": [
            195,
            185,
            245
          ]
        },
        {
          "playerId": "p96",
          "games": [
            263,
            238,
            184
          ]
        },
        {
          "playerId": "p93",
          "games": [
            210,
            210,
            210
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p95",
          "games": [
            280,
            215,
            194
          ]
        },
        {
          "playerId": "p107",
          "games": [
            183,
            183,
            183
          ],
          "blind": true
        },
        {
          "playerId": "p112",
          "games": [
            203,
            183,
            145
          ],
          "teamId": "t15"
        },
        {
          "playerId": "p84",
          "games": [
            277,
            257,
            227
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p108",
          "games": [
            245,
            218,
            179
          ],
          "teamId": "t17"
        },
        {
          "playerId": "p97",
          "games": [
            241,
            248,
            279
          ],
          "teamId": "t3"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t5",
          "awayTeamId": "t4",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t2",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t8",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t6",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t12",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t10",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t16",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t14",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t20",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t18",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t24",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t22",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 5,
      "date": "2026-10-06",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            129,
            178,
            171
          ]
        },
        {
          "playerId": "p2",
          "games": [
            183,
            158,
            168
          ]
        },
        {
          "playerId": "p4",
          "games": [
            173,
            123,
            152
          ]
        },
        {
          "playerId": "p98",
          "games": [
            169,
            207,
            200
          ]
        },
        {
          "playerId": "p5",
          "games": [
            195,
            198,
            177
          ]
        },
        {
          "playerId": "p6",
          "games": [
            150,
            243,
            200
          ]
        },
        {
          "playerId": "p7",
          "games": [
            191,
            220,
            227
          ]
        },
        {
          "playerId": "p8",
          "games": [
            181,
            182,
            179
          ]
        },
        {
          "playerId": "p9",
          "games": [
            192,
            213,
            255
          ]
        },
        {
          "playerId": "p10",
          "games": [
            181,
            229,
            226
          ]
        },
        {
          "playerId": "p11",
          "games": [
            145,
            186,
            232
          ]
        },
        {
          "playerId": "p12",
          "games": [
            277,
            247,
            206
          ]
        },
        {
          "playerId": "p13",
          "games": [
            193,
            161,
            180
          ]
        },
        {
          "playerId": "p14",
          "games": [
            245,
            247,
            226
          ]
        },
        {
          "playerId": "p15",
          "games": [
            256,
            222,
            195
          ]
        },
        {
          "playerId": "p16",
          "games": [
            226,
            225,
            207
          ]
        },
        {
          "playerId": "p107",
          "games": [
            183,
            183,
            183
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p18",
          "games": [
            122,
            210,
            169
          ]
        },
        {
          "playerId": "p19",
          "games": [
            194,
            172,
            178
          ]
        },
        {
          "playerId": "p20",
          "games": [
            115,
            171,
            211
          ]
        },
        {
          "playerId": "p21",
          "games": [
            237,
            224,
            256
          ]
        },
        {
          "playerId": "p22",
          "games": [
            248,
            144,
            180
          ]
        },
        {
          "playerId": "p23",
          "games": [
            195,
            222,
            219
          ]
        },
        {
          "playerId": "p24",
          "games": [
            246,
            256,
            266
          ]
        },
        {
          "playerId": "p30",
          "games": [
            193,
            193,
            193
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p29",
          "games": [
            171,
            155,
            142
          ]
        },
        {
          "playerId": "p101",
          "games": [
            189,
            174,
            180
          ]
        },
        {
          "playerId": "p31",
          "games": [
            177,
            163,
            179
          ]
        },
        {
          "playerId": "p25",
          "games": [
            178,
            222,
            194
          ]
        },
        {
          "playerId": "p27",
          "games": [
            171,
            166,
            197
          ]
        },
        {
          "playerId": "p28",
          "games": [
            140,
            166,
            140
          ]
        },
        {
          "playerId": "p26",
          "games": [
            164,
            148,
            130
          ]
        },
        {
          "playerId": "p33",
          "games": [
            139,
            141,
            199
          ]
        },
        {
          "playerId": "p34",
          "games": [
            192,
            206,
            201
          ]
        },
        {
          "playerId": "p35",
          "games": [
            237,
            193,
            267
          ]
        },
        {
          "playerId": "p36",
          "games": [
            171,
            165,
            201
          ]
        },
        {
          "playerId": "p37",
          "games": [
            193,
            253,
            247
          ]
        },
        {
          "playerId": "p38",
          "games": [
            227,
            191,
            200
          ]
        },
        {
          "playerId": "p39",
          "games": [
            247,
            217,
            196
          ]
        },
        {
          "playerId": "p40",
          "games": [
            155,
            184,
            188
          ]
        },
        {
          "playerId": "p44",
          "games": [
            172,
            191,
            255
          ]
        },
        {
          "playerId": "p41",
          "games": [
            202,
            197,
            189
          ]
        },
        {
          "playerId": "p102",
          "games": [
            157,
            226,
            184
          ]
        },
        {
          "playerId": "p45",
          "games": [
            177,
            194,
            205
          ]
        },
        {
          "playerId": "p47",
          "games": [
            249,
            223,
            184
          ]
        },
        {
          "playerId": "p48",
          "games": [
            181,
            200,
            226
          ]
        },
        {
          "playerId": "p46",
          "games": [
            235,
            220,
            213
          ]
        },
        {
          "playerId": "p49",
          "games": [
            237,
            182,
            209
          ]
        },
        {
          "playerId": "p50",
          "games": [
            203,
            170,
            194
          ]
        },
        {
          "playerId": "p51",
          "games": [
            212,
            212,
            212
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p52",
          "games": [
            196,
            191,
            224
          ]
        },
        {
          "playerId": "p53",
          "games": [
            161,
            166,
            153
          ]
        },
        {
          "playerId": "p54",
          "games": [
            199,
            226,
            201
          ]
        },
        {
          "playerId": "p55",
          "games": [
            176,
            130,
            222
          ]
        },
        {
          "playerId": "p56",
          "games": [
            213,
            219,
            148
          ]
        },
        {
          "playerId": "p57",
          "games": [
            197,
            225,
            192
          ]
        },
        {
          "playerId": "p58",
          "games": [
            169,
            245,
            265
          ]
        },
        {
          "playerId": "p59",
          "games": [
            222,
            224,
            160
          ]
        },
        {
          "playerId": "p61",
          "games": [
            157,
            154,
            129
          ]
        },
        {
          "playerId": "p62",
          "games": [
            149,
            162,
            194
          ]
        },
        {
          "playerId": "p63",
          "games": [
            200,
            201,
            196
          ]
        },
        {
          "playerId": "p64",
          "games": [
            168,
            192,
            269
          ]
        },
        {
          "playerId": "p66",
          "games": [
            214,
            154,
            146
          ]
        },
        {
          "playerId": "p67",
          "games": [
            186,
            191,
            151
          ]
        },
        {
          "playerId": "p68",
          "games": [
            210,
            162,
            174
          ]
        },
        {
          "playerId": "p69",
          "games": [
            137,
            168,
            137
          ]
        },
        {
          "playerId": "p70",
          "games": [
            148,
            174,
            126
          ]
        },
        {
          "playerId": "p71",
          "games": [
            171,
            125,
            142
          ]
        },
        {
          "playerId": "p72",
          "games": [
            157,
            199,
            162
          ]
        },
        {
          "playerId": "p73",
          "games": [
            149,
            179,
            196
          ]
        },
        {
          "playerId": "p74",
          "games": [
            138,
            138,
            145
          ]
        },
        {
          "playerId": "p104",
          "games": [
            184,
            138,
            137
          ]
        },
        {
          "playerId": "p76",
          "games": [
            189,
            227,
            201
          ]
        },
        {
          "playerId": "p77",
          "games": [
            137,
            139,
            189
          ]
        },
        {
          "playerId": "p79",
          "games": [
            149,
            163,
            156
          ]
        },
        {
          "playerId": "p80",
          "games": [
            184,
            211,
            213
          ]
        },
        {
          "playerId": "p105",
          "games": [
            202,
            257,
            191
          ]
        },
        {
          "playerId": "p81",
          "games": [
            255,
            238,
            194
          ]
        },
        {
          "playerId": "p82",
          "games": [
            224,
            158,
            159
          ]
        },
        {
          "playerId": "p83",
          "games": [
            189,
            181,
            210
          ]
        },
        {
          "playerId": "p106",
          "games": [
            140,
            147,
            149
          ]
        },
        {
          "playerId": "p85",
          "games": [
            210,
            211,
            212
          ]
        },
        {
          "playerId": "p86",
          "games": [
            160,
            181,
            175
          ]
        },
        {
          "playerId": "p89",
          "games": [
            178,
            168,
            191
          ]
        },
        {
          "playerId": "p90",
          "games": [
            156,
            100,
            97
          ]
        },
        {
          "playerId": "p91",
          "games": [
            161,
            214,
            146
          ]
        },
        {
          "playerId": "p92",
          "games": [
            153,
            156,
            189
          ]
        },
        {
          "playerId": "p93",
          "games": [
            259,
            214,
            195
          ]
        },
        {
          "playerId": "p94",
          "games": [
            223,
            244,
            211
          ]
        },
        {
          "playerId": "p96",
          "games": [
            278,
            191,
            210
          ]
        },
        {
          "playerId": "p95",
          "games": [
            183,
            231,
            258
          ]
        },
        {
          "playerId": "p42",
          "games": [
            221,
            182,
            155
          ],
          "teamId": "t11"
        },
        {
          "playerId": "p113",
          "games": [
            201,
            227,
            226
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p108",
          "games": [
            189,
            149,
            177
          ],
          "teamId": "t17"
        },
        {
          "playerId": "p114",
          "games": [
            192,
            194,
            205
          ],
          "teamId": "t15"
        },
        {
          "playerId": "p97",
          "games": [
            236,
            232,
            236
          ],
          "teamId": "t22"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t12",
          "awayTeamId": "t24",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t18",
          "awayTeamId": "t14",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t20",
          "awayTeamId": "t16",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t22",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t3",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t5",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t19",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t1",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t11",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t13",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t15",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t9",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 6,
      "date": "2026-10-13",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            134,
            174,
            189
          ]
        },
        {
          "playerId": "p2",
          "games": [
            138,
            97,
            166
          ]
        },
        {
          "playerId": "p3",
          "games": [
            169,
            180,
            144
          ]
        },
        {
          "playerId": "p4",
          "games": [
            124,
            123,
            155
          ]
        },
        {
          "playerId": "p5",
          "games": [
            214,
            192,
            206
          ]
        },
        {
          "playerId": "p6",
          "games": [
            186,
            198,
            158
          ]
        },
        {
          "playerId": "p7",
          "games": [
            165,
            168,
            223
          ]
        },
        {
          "playerId": "p99",
          "games": [
            191,
            156,
            173
          ],
          "outOfAverage": [
            3
          ]
        },
        {
          "playerId": "p9",
          "games": [
            178,
            176,
            166
          ]
        },
        {
          "playerId": "p10",
          "games": [
            172,
            204,
            158
          ]
        },
        {
          "playerId": "p11",
          "games": [
            257,
            206,
            231
          ]
        },
        {
          "playerId": "p12",
          "games": [
            181,
            247,
            244
          ]
        },
        {
          "playerId": "p13",
          "games": [
            156,
            156,
            174
          ]
        },
        {
          "playerId": "p14",
          "games": [
            300,
            191,
            243
          ]
        },
        {
          "playerId": "p15",
          "games": [
            205,
            214,
            167
          ]
        },
        {
          "playerId": "p16",
          "games": [
            216,
            203,
            204
          ]
        },
        {
          "playerId": "p18",
          "games": [
            181,
            192,
            162
          ]
        },
        {
          "playerId": "p19",
          "games": [
            205,
            196,
            163
          ]
        },
        {
          "playerId": "p20",
          "games": [
            207,
            190,
            170
          ]
        },
        {
          "playerId": "p112",
          "games": [
            223,
            136,
            180
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            200,
            179,
            201
          ]
        },
        {
          "playerId": "p22",
          "games": [
            235,
            138,
            150
          ]
        },
        {
          "playerId": "p23",
          "games": [
            223,
            242,
            201
          ]
        },
        {
          "playerId": "p24",
          "games": [
            190,
            211,
            223
          ]
        },
        {
          "playerId": "p30",
          "games": [
            202,
            202,
            175
          ]
        },
        {
          "playerId": "p29",
          "games": [
            186,
            156,
            169
          ]
        },
        {
          "playerId": "p101",
          "games": [
            188,
            189,
            184
          ]
        },
        {
          "playerId": "p31",
          "games": [
            159,
            172,
            222
          ]
        },
        {
          "playerId": "p25",
          "games": [
            212,
            246,
            214
          ]
        },
        {
          "playerId": "p27",
          "games": [
            173,
            143,
            193
          ]
        },
        {
          "playerId": "p28",
          "games": [
            133,
            166,
            160
          ]
        },
        {
          "playerId": "p26",
          "games": [
            151,
            146,
            134
          ]
        },
        {
          "playerId": "p33",
          "games": [
            172,
            192,
            167
          ]
        },
        {
          "playerId": "p34",
          "games": [
            172,
            194,
            177
          ]
        },
        {
          "playerId": "p35",
          "games": [
            175,
            212,
            197
          ]
        },
        {
          "playerId": "p36",
          "games": [
            180,
            199,
            222
          ]
        },
        {
          "playerId": "p37",
          "games": [
            192,
            219,
            152
          ]
        },
        {
          "playerId": "p38",
          "games": [
            237,
            206,
            209
          ]
        },
        {
          "playerId": "p39",
          "games": [
            256,
            199,
            194
          ]
        },
        {
          "playerId": "p40",
          "games": [
            258,
            243,
            247
          ]
        },
        {
          "playerId": "p44",
          "games": [
            180,
            247,
            200
          ]
        },
        {
          "playerId": "p41",
          "games": [
            193,
            179,
            158
          ]
        },
        {
          "playerId": "p43",
          "games": [
            245,
            210,
            214
          ]
        },
        {
          "playerId": "p102",
          "games": [
            221,
            171,
            148
          ]
        },
        {
          "playerId": "p47",
          "games": [
            205,
            254,
            223
          ]
        },
        {
          "playerId": "p46",
          "games": [
            203,
            236,
            220
          ]
        },
        {
          "playerId": "p115",
          "games": [
            194,
            169,
            258
          ]
        },
        {
          "playerId": "p116",
          "games": [
            183,
            164,
            169
          ]
        },
        {
          "playerId": "p50",
          "games": [
            238,
            190,
            203
          ]
        },
        {
          "playerId": "p51",
          "games": [
            212,
            212,
            212
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p52",
          "games": [
            245,
            242,
            183
          ]
        },
        {
          "playerId": "p117",
          "games": [
            258,
            210,
            156
          ]
        },
        {
          "playerId": "p53",
          "games": [
            158,
            206,
            189
          ]
        },
        {
          "playerId": "p54",
          "games": [
            168,
            212,
            258
          ]
        },
        {
          "playerId": "p55",
          "games": [
            168,
            120,
            203
          ]
        },
        {
          "playerId": "p56",
          "games": [
            243,
            213,
            189
          ]
        },
        {
          "playerId": "p57",
          "games": [
            233,
            192,
            238
          ]
        },
        {
          "playerId": "p58",
          "games": [
            278,
            206,
            256
          ]
        },
        {
          "playerId": "p59",
          "games": [
            190,
            220,
            220
          ]
        },
        {
          "playerId": "p109",
          "games": [
            242,
            210,
            200
          ]
        },
        {
          "playerId": "p61",
          "games": [
            182,
            172,
            106
          ]
        },
        {
          "playerId": "p62",
          "games": [
            189,
            167,
            165
          ]
        },
        {
          "playerId": "p64",
          "games": [
            228,
            195,
            240
          ]
        },
        {
          "playerId": "p108",
          "games": [
            203,
            211,
            189
          ],
          "teamId": "t16"
        },
        {
          "playerId": "p66",
          "games": [
            158,
            172,
            170
          ]
        },
        {
          "playerId": "p67",
          "games": [
            148,
            203,
            171
          ]
        },
        {
          "playerId": "p68",
          "games": [
            163,
            180,
            167
          ]
        },
        {
          "playerId": "p97",
          "games": [
            210,
            222,
            183
          ],
          "teamId": "t17"
        },
        {
          "playerId": "p69",
          "games": [
            128,
            151,
            122
          ]
        },
        {
          "playerId": "p70",
          "games": [
            126,
            104,
            128
          ]
        },
        {
          "playerId": "p71",
          "games": [
            133,
            152,
            111
          ]
        },
        {
          "playerId": "p72",
          "games": [
            173,
            152,
            179
          ]
        },
        {
          "playerId": "p73",
          "games": [
            194,
            171,
            200
          ]
        },
        {
          "playerId": "p74",
          "games": [
            122,
            207,
            146
          ]
        },
        {
          "playerId": "p104",
          "games": [
            170,
            168,
            125
          ]
        },
        {
          "playerId": "p76",
          "games": [
            197,
            224,
            221
          ]
        },
        {
          "playerId": "p77",
          "games": [
            138,
            169,
            151
          ]
        },
        {
          "playerId": "p79",
          "games": [
            126,
            140,
            180
          ]
        },
        {
          "playerId": "p80",
          "games": [
            225,
            154,
            247
          ]
        },
        {
          "playerId": "p105",
          "games": [
            236,
            191,
            212
          ]
        },
        {
          "playerId": "p81",
          "games": [
            257,
            194,
            197
          ]
        },
        {
          "playerId": "p82",
          "games": [
            175,
            179,
            155
          ]
        },
        {
          "playerId": "p83",
          "games": [
            162,
            136,
            166
          ]
        },
        {
          "playerId": "p106",
          "games": [
            189,
            152,
            135
          ]
        },
        {
          "playerId": "p85",
          "games": [
            201,
            181,
            194
          ]
        },
        {
          "playerId": "p88",
          "games": [
            193,
            212,
            223
          ]
        },
        {
          "playerId": "p84",
          "games": [
            246,
            227,
            200
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p118",
          "games": [
            184,
            174,
            148
          ],
          "teamId": "t22"
        },
        {
          "playerId": "p89",
          "games": [
            170,
            137,
            225
          ]
        },
        {
          "playerId": "p90",
          "games": [
            113,
            162,
            119
          ]
        },
        {
          "playerId": "p91",
          "games": [
            205,
            170,
            198
          ]
        },
        {
          "playerId": "p92",
          "games": [
            146,
            105,
            196
          ]
        },
        {
          "playerId": "p93",
          "games": [
            158,
            217,
            211
          ]
        },
        {
          "playerId": "p94",
          "games": [
            254,
            201,
            246
          ]
        },
        {
          "playerId": "p96",
          "games": [
            200,
            226,
            213
          ]
        },
        {
          "playerId": "p95",
          "games": [
            209,
            279,
            279
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t10",
          "awayTeamId": "t18",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t20",
          "awayTeamId": "t12",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t22",
          "awayTeamId": "t14",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t16",
          "awayTeamId": "t24",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t1",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t3",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t21",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t23",
          "awayTeamId": "t7",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t9",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t11",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t13",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t15",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 7,
      "date": "2026-10-27",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            172,
            177,
            167
          ]
        },
        {
          "playerId": "p3",
          "games": [
            164,
            117,
            148
          ]
        },
        {
          "playerId": "p4",
          "games": [
            131,
            178,
            162
          ]
        },
        {
          "playerId": "p98",
          "games": [
            147,
            194,
            127
          ]
        },
        {
          "playerId": "p5",
          "games": [
            194,
            165,
            199
          ]
        },
        {
          "playerId": "p6",
          "games": [
            178,
            182,
            202
          ]
        },
        {
          "playerId": "p7",
          "games": [
            163,
            178,
            147
          ]
        },
        {
          "playerId": "p99",
          "games": [
            187,
            178,
            182
          ]
        },
        {
          "playerId": "p9",
          "games": [
            178,
            201,
            239
          ]
        },
        {
          "playerId": "p10",
          "games": [
            199,
            213,
            204
          ]
        },
        {
          "playerId": "p11",
          "games": [
            187,
            147,
            225
          ]
        },
        {
          "playerId": "p12",
          "games": [
            228,
            249,
            236
          ]
        },
        {
          "playerId": "p13",
          "games": [
            116,
            187,
            176
          ]
        },
        {
          "playerId": "p14",
          "games": [
            184,
            266,
            248
          ]
        },
        {
          "playerId": "p15",
          "games": [
            163,
            279,
            254
          ]
        },
        {
          "playerId": "p16",
          "games": [
            161,
            199,
            174
          ]
        },
        {
          "playerId": "p19",
          "games": [
            154,
            157,
            150
          ]
        },
        {
          "playerId": "p20",
          "games": [
            171,
            162,
            164
          ]
        },
        {
          "playerId": "p119",
          "games": [
            181,
            217,
            190
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p112",
          "games": [
            192,
            204,
            226
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            249,
            238,
            207
          ]
        },
        {
          "playerId": "p22",
          "games": [
            148,
            137,
            205
          ]
        },
        {
          "playerId": "p23",
          "games": [
            186,
            226,
            186
          ]
        },
        {
          "playerId": "p24",
          "games": [
            247,
            258,
            222
          ]
        },
        {
          "playerId": "p30",
          "games": [
            225,
            189,
            180
          ]
        },
        {
          "playerId": "p29",
          "games": [
            171,
            160,
            175
          ]
        },
        {
          "playerId": "p101",
          "games": [
            183,
            143,
            162
          ]
        },
        {
          "playerId": "p31",
          "games": [
            180,
            180,
            180
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p27",
          "games": [
            153,
            189,
            177
          ]
        },
        {
          "playerId": "p28",
          "games": [
            138,
            145,
            188
          ]
        },
        {
          "playerId": "p26",
          "games": [
            150,
            191,
            146
          ]
        },
        {
          "playerId": "p97",
          "games": [
            178,
            191,
            211
          ],
          "teamId": "t8"
        },
        {
          "playerId": "p33",
          "games": [
            149,
            126,
            162
          ]
        },
        {
          "playerId": "p34",
          "games": [
            185,
            144,
            145
          ]
        },
        {
          "playerId": "p35",
          "games": [
            146,
            171,
            179
          ]
        },
        {
          "playerId": "p36",
          "games": [
            208,
            166,
            203
          ]
        },
        {
          "playerId": "p37",
          "games": [
            159,
            211,
            175
          ]
        },
        {
          "playerId": "p38",
          "games": [
            235,
            181,
            233
          ]
        },
        {
          "playerId": "p39",
          "games": [
            246,
            193,
            173
          ]
        },
        {
          "playerId": "p40",
          "games": [
            181,
            209,
            244
          ]
        },
        {
          "playerId": "p44",
          "games": [
            237,
            194,
            224
          ]
        },
        {
          "playerId": "p41",
          "games": [
            162,
            125,
            131
          ]
        },
        {
          "playerId": "p43",
          "games": [
            209,
            206,
            247
          ]
        },
        {
          "playerId": "p102",
          "games": [
            215,
            212,
            232
          ]
        },
        {
          "playerId": "p45",
          "games": [
            169,
            172,
            142
          ]
        },
        {
          "playerId": "p47",
          "games": [
            244,
            192,
            183
          ]
        },
        {
          "playerId": "p48",
          "games": [
            299,
            202,
            161
          ]
        },
        {
          "playerId": "p46",
          "games": [
            183,
            237,
            216
          ]
        },
        {
          "playerId": "p49",
          "games": [
            223,
            198,
            217
          ]
        },
        {
          "playerId": "p50",
          "games": [
            247,
            269,
            255
          ]
        },
        {
          "playerId": "p51",
          "games": [
            null,
            243,
            248
          ]
        },
        {
          "playerId": "p52",
          "games": [
            278,
            null,
            null
          ]
        },
        {
          "playerId": "p100",
          "games": [
            205,
            241,
            189
          ],
          "teamId": "t13"
        },
        {
          "playerId": "p53",
          "games": [
            173,
            201,
            162
          ]
        },
        {
          "playerId": "p54",
          "games": [
            182,
            256,
            235
          ]
        },
        {
          "playerId": "p55",
          "games": [
            177,
            177,
            177
          ]
        },
        {
          "playerId": "p56",
          "games": [
            181,
            179,
            227
          ]
        },
        {
          "playerId": "p57",
          "games": [
            176,
            228,
            201
          ]
        },
        {
          "playerId": "p58",
          "games": [
            205,
            204,
            203
          ]
        },
        {
          "playerId": "p59",
          "games": [
            245,
            233,
            263
          ]
        },
        {
          "playerId": "p109",
          "games": [
            203,
            196,
            215
          ]
        },
        {
          "playerId": "p61",
          "games": [
            173,
            146,
            157
          ]
        },
        {
          "playerId": "p62",
          "games": [
            191,
            162,
            177
          ]
        },
        {
          "playerId": "p63",
          "games": [
            182,
            182,
            182
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p64",
          "games": [
            204,
            193,
            233
          ]
        },
        {
          "playerId": "p65",
          "games": [
            168,
            135,
            139
          ]
        },
        {
          "playerId": "p66",
          "games": [
            188,
            181,
            194
          ]
        },
        {
          "playerId": "p67",
          "games": [
            166,
            194,
            199
          ]
        },
        {
          "playerId": "p68",
          "games": [
            141,
            178,
            172
          ]
        },
        {
          "playerId": "p69",
          "games": [
            153,
            163,
            120
          ]
        },
        {
          "playerId": "p70",
          "games": [
            156,
            115,
            141
          ]
        },
        {
          "playerId": "p71",
          "games": [
            123,
            139,
            111
          ]
        },
        {
          "playerId": "p72",
          "games": [
            169,
            211,
            148
          ]
        },
        {
          "playerId": "p73",
          "games": [
            203,
            234,
            209
          ]
        },
        {
          "playerId": "p74",
          "games": [
            157,
            110,
            170
          ]
        },
        {
          "playerId": "p75",
          "games": [
            206,
            210,
            224
          ]
        },
        {
          "playerId": "p76",
          "games": [
            160,
            190,
            183
          ]
        },
        {
          "playerId": "p77",
          "games": [
            154,
            135,
            201
          ]
        },
        {
          "playerId": "p79",
          "games": [
            176,
            192,
            133
          ]
        },
        {
          "playerId": "p105",
          "games": [
            200,
            160,
            184
          ]
        },
        {
          "playerId": "p120",
          "games": [
            192,
            204,
            217
          ]
        },
        {
          "playerId": "p81",
          "games": [
            179,
            258,
            235
          ]
        },
        {
          "playerId": "p82",
          "games": [
            184,
            205,
            225
          ]
        },
        {
          "playerId": "p83",
          "games": [
            166,
            175,
            202
          ]
        },
        {
          "playerId": "p106",
          "games": [
            188,
            144,
            140
          ]
        },
        {
          "playerId": "p85",
          "games": [
            214,
            194,
            193
          ]
        },
        {
          "playerId": "p86",
          "games": [
            150,
            188,
            205
          ]
        },
        {
          "playerId": "p118",
          "games": [
            225,
            194,
            177
          ]
        },
        {
          "playerId": "p88",
          "games": [
            226,
            216,
            225
          ]
        },
        {
          "playerId": "p89",
          "games": [
            192,
            176,
            159
          ]
        },
        {
          "playerId": "p90",
          "games": [
            134,
            115,
            192
          ]
        },
        {
          "playerId": "p91",
          "games": [
            180,
            150,
            195
          ]
        },
        {
          "playerId": "p92",
          "games": [
            115,
            164,
            144
          ]
        },
        {
          "playerId": "p93",
          "games": [
            207,
            169,
            192
          ]
        },
        {
          "playerId": "p94",
          "games": [
            231,
            211,
            264
          ]
        },
        {
          "playerId": "p95",
          "games": [
            246,
            206,
            212
          ]
        },
        {
          "playerId": "p96",
          "games": [
            266,
            209,
            239
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t22",
          "awayTeamId": "t16",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t24",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t18",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t20",
          "awayTeamId": "t14",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t21",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t23",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t17",
          "awayTeamId": "t3",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t19",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t6",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t8",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t2",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t4",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 8,
      "date": "2026-11-03",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            191,
            128,
            139
          ]
        },
        {
          "playerId": "p3",
          "games": [
            166,
            162,
            123
          ]
        },
        {
          "playerId": "p4",
          "games": [
            131,
            115,
            124
          ]
        },
        {
          "playerId": "p98",
          "games": [
            156,
            182,
            197
          ]
        },
        {
          "playerId": "p6",
          "games": [
            188,
            212,
            216
          ]
        },
        {
          "playerId": "p7",
          "games": [
            179,
            198,
            174
          ]
        },
        {
          "playerId": "p8",
          "games": [
            205,
            188,
            229
          ]
        },
        {
          "playerId": "p99",
          "games": [
            189,
            208,
            203
          ]
        },
        {
          "playerId": "p9",
          "games": [
            224,
            185,
            207
          ]
        },
        {
          "playerId": "p10",
          "games": [
            170,
            186,
            193
          ]
        },
        {
          "playerId": "p11",
          "games": [
            192,
            202,
            246
          ]
        },
        {
          "playerId": "p12",
          "games": [
            248,
            215,
            228
          ]
        },
        {
          "playerId": "p13",
          "games": [
            160,
            165,
            157
          ]
        },
        {
          "playerId": "p14",
          "games": [
            236,
            209,
            198
          ]
        },
        {
          "playerId": "p15",
          "games": [
            236,
            200,
            196
          ]
        },
        {
          "playerId": "p16",
          "games": [
            156,
            217,
            214
          ]
        },
        {
          "playerId": "p18",
          "games": [
            160,
            204,
            167
          ]
        },
        {
          "playerId": "p19",
          "games": [
            224,
            147,
            150
          ]
        },
        {
          "playerId": "p20",
          "games": [
            146,
            151,
            132
          ]
        },
        {
          "playerId": "p112",
          "games": [
            204,
            182,
            159
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            187,
            245,
            242
          ]
        },
        {
          "playerId": "p22",
          "games": [
            177,
            168,
            188
          ]
        },
        {
          "playerId": "p23",
          "games": [
            222,
            213,
            192
          ]
        },
        {
          "playerId": "p24",
          "games": [
            289,
            231,
            191
          ]
        },
        {
          "playerId": "p30",
          "games": [
            163,
            244,
            190
          ]
        },
        {
          "playerId": "p29",
          "games": [
            115,
            180,
            145
          ]
        },
        {
          "playerId": "p101",
          "games": [
            170,
            173,
            198
          ]
        },
        {
          "playerId": "p31",
          "games": [
            180,
            180,
            180
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p25",
          "games": [
            198,
            210,
            182
          ]
        },
        {
          "playerId": "p27",
          "games": [
            135,
            149,
            166
          ]
        },
        {
          "playerId": "p28",
          "games": [
            167,
            119,
            148
          ]
        },
        {
          "playerId": "p26",
          "games": [
            166,
            158,
            213
          ]
        },
        {
          "playerId": "p33",
          "games": [
            149,
            158,
            175
          ]
        },
        {
          "playerId": "p34",
          "games": [
            202,
            213,
            180
          ]
        },
        {
          "playerId": "p35",
          "games": [
            162,
            183,
            193
          ]
        },
        {
          "playerId": "p36",
          "games": [
            169,
            257,
            156
          ]
        },
        {
          "playerId": "p37",
          "games": [
            197,
            237,
            212
          ]
        },
        {
          "playerId": "p38",
          "games": [
            210,
            259,
            168
          ]
        },
        {
          "playerId": "p39",
          "games": [
            138,
            202,
            200
          ]
        },
        {
          "playerId": "p40",
          "games": [
            169,
            177,
            196
          ]
        },
        {
          "playerId": "p44",
          "games": [
            205,
            257,
            225
          ]
        },
        {
          "playerId": "p43",
          "games": [
            175,
            228,
            226
          ]
        },
        {
          "playerId": "p102",
          "games": [
            235,
            166,
            205
          ]
        },
        {
          "playerId": "p42",
          "games": [
            179,
            138,
            165
          ],
          "teamId": "t11"
        },
        {
          "playerId": "p45",
          "games": [
            211,
            194,
            201
          ]
        },
        {
          "playerId": "p47",
          "games": [
            225,
            262,
            215
          ]
        },
        {
          "playerId": "p46",
          "games": [
            248,
            226,
            218
          ]
        },
        {
          "playerId": "p97",
          "games": [
            186,
            243,
            216
          ],
          "teamId": "t12"
        },
        {
          "playerId": "p49",
          "games": [
            268,
            228,
            222
          ]
        },
        {
          "playerId": "p50",
          "games": [
            202,
            244,
            255
          ]
        },
        {
          "playerId": "p51",
          "games": [
            226,
            208,
            217
          ]
        },
        {
          "playerId": "p100",
          "games": [
            162,
            141,
            192
          ],
          "teamId": "t13"
        },
        {
          "playerId": "p53",
          "games": [
            179,
            167,
            192
          ]
        },
        {
          "playerId": "p54",
          "games": [
            256,
            243,
            226
          ]
        },
        {
          "playerId": "p55",
          "games": [
            173,
            117,
            189
          ]
        },
        {
          "playerId": "p56",
          "games": [
            204,
            184,
            258
          ]
        },
        {
          "playerId": "p58",
          "games": [
            201,
            233,
            224
          ]
        },
        {
          "playerId": "p59",
          "games": [
            200,
            204,
            235
          ]
        },
        {
          "playerId": "p109",
          "games": [
            211,
            251,
            205
          ]
        },
        {
          "playerId": "p113",
          "games": [
            191,
            175,
            194
          ],
          "teamId": "t15"
        },
        {
          "playerId": "p61",
          "games": [
            154,
            147,
            149
          ]
        },
        {
          "playerId": "p62",
          "games": [
            129,
            172,
            169
          ]
        },
        {
          "playerId": "p63",
          "games": [
            227,
            167,
            172
          ]
        },
        {
          "playerId": "p64",
          "games": [
            199,
            168,
            158
          ]
        },
        {
          "playerId": "p65",
          "games": [
            184,
            172,
            164
          ]
        },
        {
          "playerId": "p66",
          "games": [
            167,
            145,
            157
          ]
        },
        {
          "playerId": "p67",
          "games": [
            184,
            173,
            202
          ]
        },
        {
          "playerId": "p68",
          "games": [
            200,
            149,
            154
          ]
        },
        {
          "playerId": "p69",
          "games": [
            134,
            102,
            147
          ]
        },
        {
          "playerId": "p70",
          "games": [
            124,
            149,
            171
          ]
        },
        {
          "playerId": "p71",
          "games": [
            125,
            90,
            105
          ]
        },
        {
          "playerId": "p121",
          "games": [
            184,
            182,
            123
          ],
          "teamId": "t18"
        },
        {
          "playerId": "p73",
          "games": [
            236,
            260,
            228
          ]
        },
        {
          "playerId": "p74",
          "games": [
            129,
            140,
            199
          ]
        },
        {
          "playerId": "p75",
          "games": [
            223,
            203,
            198
          ]
        },
        {
          "playerId": "p76",
          "games": [
            197,
            243,
            289
          ]
        },
        {
          "playerId": "p77",
          "games": [
            174,
            121,
            182
          ]
        },
        {
          "playerId": "p79",
          "games": [
            147,
            169,
            168
          ]
        },
        {
          "playerId": "p105",
          "games": [
            192,
            194,
            159
          ]
        },
        {
          "playerId": "p120",
          "games": [
            215,
            191,
            224
          ]
        },
        {
          "playerId": "p81",
          "games": [
            299,
            247,
            265
          ]
        },
        {
          "playerId": "p82",
          "games": [
            159,
            180,
            195
          ]
        },
        {
          "playerId": "p83",
          "games": [
            180,
            201,
            177
          ]
        },
        {
          "playerId": "p106",
          "games": [
            162,
            179,
            220
          ]
        },
        {
          "playerId": "p86",
          "games": [
            186,
            167,
            190
          ]
        },
        {
          "playerId": "p118",
          "games": [
            192,
            176,
            178
          ]
        },
        {
          "playerId": "p88",
          "games": [
            226,
            158,
            219
          ]
        },
        {
          "playerId": "p84",
          "games": [
            268,
            264,
            224
          ]
        },
        {
          "playerId": "p89",
          "games": [
            179,
            156,
            149
          ]
        },
        {
          "playerId": "p90",
          "games": [
            175,
            149,
            146
          ]
        },
        {
          "playerId": "p92",
          "games": [
            151,
            154,
            159
          ]
        },
        {
          "playerId": "p108",
          "games": [
            161,
            179,
            204
          ],
          "teamId": "t23"
        },
        {
          "playerId": "p93",
          "games": [
            199,
            196,
            277
          ]
        },
        {
          "playerId": "p94",
          "games": [
            194,
            246,
            195
          ]
        },
        {
          "playerId": "p95",
          "games": [
            244,
            223,
            235
          ]
        },
        {
          "playerId": "p96",
          "games": [
            255,
            235,
            204
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t9",
          "awayTeamId": "t1",
          "lanes": "1-2",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t3",
          "lanes": "3-4",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t5",
          "lanes": "5-6",
          "homePoints": 2,
          "awayPoints": 2
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t7",
          "lanes": "7-8",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t18",
          "lanes": "9-10",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t20",
          "lanes": "11-12",
          "homePoints": 1,
          "awayPoints": 3
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t22",
          "lanes": "13-14",
          "homePoints": 2,
          "awayPoints": 2
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t24",
          "lanes": "15-16",
          "homePoints": 0,
          "awayPoints": 4
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t17",
          "lanes": "17-18",
          "homePoints": 1,
          "awayPoints": 3
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t19",
          "lanes": "19-20",
          "homePoints": 2,
          "awayPoints": 2
        },
        {
          "homeTeamId": "t14",
          "awayTeamId": "t21",
          "lanes": "21-22",
          "homePoints": 2,
          "awayPoints": 2
        },
        {
          "homeTeamId": "t16",
          "awayTeamId": "t23",
          "lanes": "23-24",
          "homePoints": 0,
          "awayPoints": 4
        }
      ]
    },
    {
      "number": 9,
      "date": "2026-11-10",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            162,
            183,
            181
          ]
        },
        {
          "playerId": "p2",
          "games": [
            185,
            135,
            115
          ]
        },
        {
          "playerId": "p3",
          "games": [
            151,
            142,
            235
          ]
        },
        {
          "playerId": "p98",
          "games": [
            182,
            188,
            159
          ]
        },
        {
          "playerId": "p5",
          "games": [
            178,
            199,
            200
          ]
        },
        {
          "playerId": "p6",
          "games": [
            157,
            135,
            202
          ]
        },
        {
          "playerId": "p7",
          "games": [
            168,
            223,
            190
          ]
        },
        {
          "playerId": "p99",
          "games": [
            201,
            214,
            193
          ]
        },
        {
          "playerId": "p9",
          "games": [
            160,
            222,
            210
          ]
        },
        {
          "playerId": "p10",
          "games": [
            205,
            189,
            238
          ]
        },
        {
          "playerId": "p11",
          "games": [
            166,
            213,
            178
          ]
        },
        {
          "playerId": "p12",
          "games": [
            188,
            206,
            198
          ]
        },
        {
          "playerId": "p13",
          "games": [
            157,
            198,
            143
          ]
        },
        {
          "playerId": "p14",
          "games": [
            159,
            214,
            181
          ]
        },
        {
          "playerId": "p15",
          "games": [
            201,
            183,
            199
          ]
        },
        {
          "playerId": "p16",
          "games": [
            190,
            196,
            159
          ]
        },
        {
          "playerId": "p19",
          "games": [
            176,
            168,
            188
          ]
        },
        {
          "playerId": "p20",
          "games": [
            159,
            165,
            155
          ]
        },
        {
          "playerId": "p119",
          "games": [
            180,
            237,
            172
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p108",
          "games": [
            244,
            249,
            216
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p22",
          "games": [
            185,
            190,
            258
          ]
        },
        {
          "playerId": "p23",
          "games": [
            205,
            257,
            237
          ]
        },
        {
          "playerId": "p24",
          "games": [
            221,
            213,
            221
          ]
        },
        {
          "playerId": "p122",
          "games": [
            221,
            254,
            234
          ]
        },
        {
          "playerId": "p30",
          "games": [
            170,
            157,
            158
          ]
        },
        {
          "playerId": "p29",
          "games": [
            164,
            185,
            157
          ]
        },
        {
          "playerId": "p101",
          "games": [
            222,
            162,
            177
          ]
        },
        {
          "playerId": "p31",
          "games": [
            279,
            173,
            199
          ]
        },
        {
          "playerId": "p25",
          "games": [
            211,
            192,
            249
          ]
        },
        {
          "playerId": "p27",
          "games": [
            192,
            175,
            157
          ]
        },
        {
          "playerId": "p28",
          "games": [
            154,
            128,
            152
          ]
        },
        {
          "playerId": "p26",
          "games": [
            202,
            170,
            195
          ]
        },
        {
          "playerId": "p33",
          "games": [
            193,
            204,
            186
          ]
        },
        {
          "playerId": "p34",
          "games": [
            159,
            232,
            210
          ]
        },
        {
          "playerId": "p35",
          "games": [
            154,
            142,
            193
          ]
        },
        {
          "playerId": "p36",
          "games": [
            204,
            181,
            161
          ]
        },
        {
          "playerId": "p37",
          "games": [
            246,
            193,
            188
          ]
        },
        {
          "playerId": "p38",
          "games": [
            206,
            237,
            202
          ]
        },
        {
          "playerId": "p39",
          "games": [
            212,
            223,
            149
          ]
        },
        {
          "playerId": "p40",
          "games": [
            287,
            248,
            205
          ]
        },
        {
          "playerId": "p44",
          "games": [
            173,
            256,
            208
          ]
        },
        {
          "playerId": "p41",
          "games": [
            130,
            210,
            207
          ]
        },
        {
          "playerId": "p43",
          "games": [
            221,
            183,
            223
          ]
        },
        {
          "playerId": "p102",
          "games": [
            182,
            136,
            171
          ]
        },
        {
          "playerId": "p45",
          "games": [
            189,
            170,
            171
          ]
        },
        {
          "playerId": "p47",
          "games": [
            197,
            191,
            246
          ]
        },
        {
          "playerId": "p46",
          "games": [
            248,
            201,
            201
          ]
        },
        {
          "playerId": "p97",
          "games": [
            226,
            225,
            193
          ],
          "teamId": "t12"
        },
        {
          "playerId": "p49",
          "games": [
            227,
            236,
            278
          ]
        },
        {
          "playerId": "p50",
          "games": [
            206,
            257,
            223
          ]
        },
        {
          "playerId": "p51",
          "games": [
            206,
            209,
            172
          ]
        },
        {
          "playerId": "p52",
          "games": [
            289,
            215,
            269
          ]
        },
        {
          "playerId": "p53",
          "games": [
            226,
            169,
            191
          ]
        },
        {
          "playerId": "p54",
          "games": [
            202,
            231,
            181
          ]
        },
        {
          "playerId": "p55",
          "games": [
            188,
            171,
            167
          ]
        },
        {
          "playerId": "p56",
          "games": [
            246,
            228,
            239
          ]
        },
        {
          "playerId": "p57",
          "games": [
            247,
            245,
            216
          ]
        },
        {
          "playerId": "p58",
          "games": [
            212,
            201,
            203
          ]
        },
        {
          "playerId": "p59",
          "games": [
            220,
            215,
            189
          ]
        },
        {
          "playerId": "p123",
          "games": [
            242,
            193,
            192
          ]
        },
        {
          "playerId": "p61",
          "games": [
            169,
            145,
            143
          ]
        },
        {
          "playerId": "p62",
          "games": [
            139,
            124,
            204
          ]
        },
        {
          "playerId": "p63",
          "games": [
            178,
            205,
            145
          ]
        },
        {
          "playerId": "p64",
          "games": [
            177,
            178,
            264
          ]
        },
        {
          "playerId": "p66",
          "games": [
            166,
            151,
            158
          ]
        },
        {
          "playerId": "p67",
          "games": [
            130,
            178,
            192
          ]
        },
        {
          "playerId": "p68",
          "games": [
            159,
            174,
            186
          ]
        },
        {
          "playerId": "p124",
          "games": [
            258,
            205,
            259
          ]
        },
        {
          "playerId": "p69",
          "games": [
            147,
            156,
            159
          ]
        },
        {
          "playerId": "p70",
          "games": [
            136,
            150,
            104
          ]
        },
        {
          "playerId": "p71",
          "games": [
            140,
            150,
            116
          ]
        },
        {
          "playerId": "p72",
          "games": [
            143,
            166,
            122
          ]
        },
        {
          "playerId": "p73",
          "games": [
            214,
            180,
            166
          ]
        },
        {
          "playerId": "p74",
          "games": [
            137,
            145,
            183
          ]
        },
        {
          "playerId": "p75",
          "games": [
            191,
            174,
            211
          ]
        },
        {
          "playerId": "p76",
          "games": [
            266,
            243,
            163
          ]
        },
        {
          "playerId": "p77",
          "games": [
            206,
            171,
            203
          ]
        },
        {
          "playerId": "p79",
          "games": [
            170,
            171,
            172
          ]
        },
        {
          "playerId": "p80",
          "games": [
            247,
            199,
            191
          ]
        },
        {
          "playerId": "p105",
          "games": [
            169,
            189,
            190
          ]
        },
        {
          "playerId": "p81",
          "games": [
            212,
            199,
            221
          ]
        },
        {
          "playerId": "p82",
          "games": [
            186,
            158,
            257
          ]
        },
        {
          "playerId": "p106",
          "games": [
            133,
            151,
            115
          ]
        },
        {
          "playerId": "p84",
          "games": [
            172,
            237,
            227
          ],
          "teamId": "t21"
        },
        {
          "playerId": "p85",
          "games": [
            225,
            243,
            212
          ]
        },
        {
          "playerId": "p86",
          "games": [
            150,
            191,
            160
          ]
        },
        {
          "playerId": "p118",
          "games": [
            213,
            182,
            179
          ]
        },
        {
          "playerId": "p88",
          "games": [
            225,
            184,
            178
          ]
        },
        {
          "playerId": "p89",
          "games": [
            139,
            153,
            191
          ]
        },
        {
          "playerId": "p90",
          "games": [
            115,
            144,
            144
          ]
        },
        {
          "playerId": "p91",
          "games": [
            167,
            131,
            149
          ]
        },
        {
          "playerId": "p92",
          "games": [
            156,
            147,
            171
          ]
        },
        {
          "playerId": "p93",
          "games": [
            178,
            206,
            213
          ]
        },
        {
          "playerId": "p94",
          "games": [
            255,
            234,
            212
          ]
        },
        {
          "playerId": "p95",
          "games": [
            184,
            226,
            255
          ]
        },
        {
          "playerId": "p96",
          "games": [
            188,
            216,
            224
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t13",
          "awayTeamId": "t7",
          "lanes": "1-2",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t5",
          "lanes": "3-4",
          "homePoints": 1,
          "awayPoints": 3
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t3",
          "lanes": "5-6",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t1",
          "lanes": "7-8",
          "homePoints": 2,
          "awayPoints": 2
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t22",
          "lanes": "9-10",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t24",
          "lanes": "11-12",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t18",
          "lanes": "13-14",
          "homePoints": 0,
          "awayPoints": 4
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t20",
          "lanes": "15-16",
          "homePoints": 1.5,
          "awayPoints": 2.5
        },
        {
          "homeTeamId": "t14",
          "awayTeamId": "t23",
          "lanes": "17-18",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t16",
          "awayTeamId": "t21",
          "lanes": "19-20",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t19",
          "lanes": "21-22",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t17",
          "lanes": "23-24",
          "homePoints": 3,
          "awayPoints": 1
        }
      ]
    },
    {
      "number": 10,
      "date": "2026-11-17",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            161,
            177,
            137
          ]
        },
        {
          "playerId": "p2",
          "games": [
            126,
            126,
            152
          ]
        },
        {
          "playerId": "p4",
          "games": [
            144,
            159,
            159
          ]
        },
        {
          "playerId": "p98",
          "games": [
            176,
            159,
            247
          ]
        },
        {
          "playerId": "p5",
          "games": [
            195,
            205,
            196
          ]
        },
        {
          "playerId": "p6",
          "games": [
            186,
            192,
            181
          ]
        },
        {
          "playerId": "p7",
          "games": [
            203,
            191,
            221
          ]
        },
        {
          "playerId": "p99",
          "games": [
            139,
            223,
            211
          ]
        },
        {
          "playerId": "p9",
          "games": [
            246,
            215,
            190
          ]
        },
        {
          "playerId": "p10",
          "games": [
            258,
            224,
            233
          ]
        },
        {
          "playerId": "p11",
          "games": [
            193,
            264,
            197
          ]
        },
        {
          "playerId": "p12",
          "games": [
            237,
            216,
            195
          ]
        },
        {
          "playerId": "p13",
          "games": [
            147,
            156,
            134
          ]
        },
        {
          "playerId": "p14",
          "games": [
            180,
            172,
            275
          ]
        },
        {
          "playerId": "p15",
          "games": [
            183,
            201,
            199
          ]
        },
        {
          "playerId": "p16",
          "games": [
            225,
            203,
            225
          ]
        },
        {
          "playerId": "p18",
          "games": [
            159,
            160,
            146
          ]
        },
        {
          "playerId": "p19",
          "games": [
            159,
            167,
            167
          ]
        },
        {
          "playerId": "p20",
          "games": [
            150,
            167,
            142
          ]
        },
        {
          "playerId": "p112",
          "games": [
            160,
            222,
            212
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            159,
            199,
            268
          ]
        },
        {
          "playerId": "p22",
          "games": [
            178,
            236,
            203
          ]
        },
        {
          "playerId": "p23",
          "games": [
            226,
            269,
            202
          ]
        },
        {
          "playerId": "p24",
          "games": [
            266,
            189,
            210
          ]
        },
        {
          "playerId": "p30",
          "games": [
            115,
            214,
            184
          ]
        },
        {
          "playerId": "p29",
          "games": [
            200,
            191,
            213
          ]
        },
        {
          "playerId": "p101",
          "games": [
            179,
            147,
            195
          ]
        },
        {
          "playerId": "p31",
          "games": [
            172,
            207,
            168
          ]
        },
        {
          "playerId": "p25",
          "games": [
            203,
            177,
            180
          ]
        },
        {
          "playerId": "p27",
          "games": [
            140,
            106,
            142
          ]
        },
        {
          "playerId": "p28",
          "games": [
            135,
            145,
            164
          ]
        },
        {
          "playerId": "p26",
          "games": [
            173,
            193,
            198
          ]
        },
        {
          "playerId": "p33",
          "games": [
            194,
            162,
            180
          ]
        },
        {
          "playerId": "p34",
          "games": [
            199,
            200,
            202
          ]
        },
        {
          "playerId": "p35",
          "games": [
            171,
            212,
            147
          ]
        },
        {
          "playerId": "p36",
          "games": [
            181,
            226,
            203
          ]
        },
        {
          "playerId": "p37",
          "games": [
            197,
            214,
            234
          ]
        },
        {
          "playerId": "p38",
          "games": [
            246,
            224,
            195
          ]
        },
        {
          "playerId": "p39",
          "games": [
            188,
            216,
            168
          ]
        },
        {
          "playerId": "p40",
          "games": [
            185,
            198,
            258
          ]
        },
        {
          "playerId": "p44",
          "games": [
            193,
            246,
            178
          ]
        },
        {
          "playerId": "p41",
          "games": [
            150,
            243,
            173
          ]
        },
        {
          "playerId": "p43",
          "games": [
            204,
            168,
            195
          ]
        },
        {
          "playerId": "p102",
          "games": [
            212,
            203,
            221
          ]
        },
        {
          "playerId": "p45",
          "games": [
            176,
            184,
            160
          ]
        },
        {
          "playerId": "p47",
          "games": [
            195,
            257,
            268
          ]
        },
        {
          "playerId": "p48",
          "games": [
            256,
            236,
            259
          ]
        },
        {
          "playerId": "p46",
          "games": [
            203,
            241,
            215
          ]
        },
        {
          "playerId": "p49",
          "games": [
            200,
            199,
            215
          ]
        },
        {
          "playerId": "p50",
          "games": [
            223,
            245,
            216
          ]
        },
        {
          "playerId": "p51",
          "games": [
            225,
            236,
            267
          ]
        },
        {
          "playerId": "p52",
          "games": [
            215,
            214,
            246
          ]
        },
        {
          "playerId": "p53",
          "games": [
            152,
            156,
            146
          ]
        },
        {
          "playerId": "p55",
          "games": [
            171,
            160,
            160
          ]
        },
        {
          "playerId": "p56",
          "games": [
            173,
            204,
            190
          ]
        },
        {
          "playerId": "p97",
          "games": [
            227,
            228,
            246
          ],
          "teamId": "t14"
        },
        {
          "playerId": "p57",
          "games": [
            213,
            223,
            246
          ]
        },
        {
          "playerId": "p59",
          "games": [
            224,
            226,
            258
          ]
        },
        {
          "playerId": "p109",
          "games": [
            257,
            278,
            224
          ]
        },
        {
          "playerId": "p122",
          "games": [
            234,
            245,
            180
          ],
          "teamId": "t15"
        },
        {
          "playerId": "p61",
          "games": [
            133,
            130,
            193
          ]
        },
        {
          "playerId": "p62",
          "games": [
            171,
            158,
            188
          ]
        },
        {
          "playerId": "p64",
          "games": [
            211,
            165,
            184
          ]
        },
        {
          "playerId": "p3",
          "games": [
            160,
            158,
            152
          ],
          "teamId": "t16"
        },
        {
          "playerId": "p65",
          "games": [
            141,
            140,
            165
          ]
        },
        {
          "playerId": "p66",
          "games": [
            150,
            154,
            187
          ]
        },
        {
          "playerId": "p67",
          "games": [
            223,
            225,
            160
          ]
        },
        {
          "playerId": "p68",
          "games": [
            166,
            148,
            200
          ]
        },
        {
          "playerId": "p69",
          "games": [
            117,
            149,
            127
          ]
        },
        {
          "playerId": "p70",
          "games": [
            125,
            182,
            112
          ]
        },
        {
          "playerId": "p71",
          "games": [
            146,
            169,
            118
          ]
        },
        {
          "playerId": "p72",
          "games": [
            181,
            172,
            135
          ]
        },
        {
          "playerId": "p73",
          "games": [
            192,
            245,
            190
          ]
        },
        {
          "playerId": "p74",
          "games": [
            178,
            204,
            210
          ]
        },
        {
          "playerId": "p75",
          "games": [
            202,
            196,
            192
          ]
        },
        {
          "playerId": "p76",
          "games": [
            189,
            256,
            247
          ]
        },
        {
          "playerId": "p77",
          "games": [
            153,
            152,
            143
          ]
        },
        {
          "playerId": "p79",
          "games": [
            147,
            170,
            170
          ]
        },
        {
          "playerId": "p80",
          "games": [
            158,
            154,
            153
          ]
        },
        {
          "playerId": "p105",
          "games": [
            215,
            190,
            171
          ]
        },
        {
          "playerId": "p81",
          "games": [
            175,
            174,
            214
          ]
        },
        {
          "playerId": "p82",
          "games": [
            193,
            173,
            231
          ]
        },
        {
          "playerId": "p106",
          "games": [
            141,
            135,
            130
          ]
        },
        {
          "playerId": "p113",
          "games": [
            183,
            189,
            225
          ],
          "teamId": "t21"
        },
        {
          "playerId": "p85",
          "games": [
            201,
            200,
            213
          ]
        },
        {
          "playerId": "p86",
          "games": [
            125,
            164,
            195
          ]
        },
        {
          "playerId": "p118",
          "games": [
            184,
            189,
            179
          ]
        },
        {
          "playerId": "p88",
          "games": [
            184,
            227,
            183
          ]
        },
        {
          "playerId": "p90",
          "games": [
            155,
            179,
            165
          ]
        },
        {
          "playerId": "p91",
          "games": [
            170,
            185,
            192
          ]
        },
        {
          "playerId": "p92",
          "games": [
            195,
            168,
            174
          ]
        },
        {
          "playerId": "p108",
          "games": [
            182,
            173,
            199
          ],
          "teamId": "t23"
        },
        {
          "playerId": "p93",
          "games": [
            162,
            181,
            235
          ]
        },
        {
          "playerId": "p95",
          "games": [
            203,
            300,
            258
          ]
        },
        {
          "playerId": "p125",
          "games": [
            232,
            195,
            190
          ]
        },
        {
          "playerId": "p124",
          "games": [
            247,
            244,
            224
          ],
          "teamId": "t24"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t15",
          "awayTeamId": "t3",
          "lanes": "1-2",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t1",
          "lanes": "3-4",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t7",
          "lanes": "5-6",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t5",
          "lanes": "7-8",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t24",
          "lanes": "9-10",
          "homePoints": 0,
          "awayPoints": 4
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t22",
          "lanes": "11-12",
          "homePoints": 4,
          "awayPoints": 0
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t20",
          "lanes": "13-14",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t18",
          "lanes": "15-16",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t16",
          "awayTeamId": "t19",
          "lanes": "17-18",
          "homePoints": 0,
          "awayPoints": 4
        },
        {
          "homeTeamId": "t14",
          "awayTeamId": "t17",
          "lanes": "19-20",
          "homePoints": 1,
          "awayPoints": 3
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t23",
          "lanes": "21-22",
          "homePoints": 3,
          "awayPoints": 1
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t21",
          "lanes": "23-24",
          "homePoints": 4,
          "awayPoints": 0
        }
      ]
    },
    {
      "number": 11,
      "date": "2026-11-24",
      "scores": [
        {
          "playerId": "p25",
          "games": [
            232,
            212,
            236
          ]
        }
      ],
      "teamTotals": [
        {
          "teamId": "t1",
          "series": 1890,
          "hdcpSeries": 2580,
          "games": 3
        },
        {
          "teamId": "t2",
          "series": 2247,
          "hdcpSeries": 2559,
          "games": 3
        },
        {
          "teamId": "t3",
          "series": 2719,
          "hdcpSeries": 2836,
          "games": 3
        },
        {
          "teamId": "t4",
          "series": 2467,
          "hdcpSeries": 2689,
          "games": 3
        },
        {
          "teamId": "t5",
          "series": 1993,
          "hdcpSeries": 2536,
          "games": 3
        },
        {
          "teamId": "t6",
          "series": 2531,
          "hdcpSeries": 2615,
          "games": 3
        },
        {
          "teamId": "t7",
          "series": 2137,
          "hdcpSeries": 2545,
          "games": 3
        },
        {
          "teamId": "t8",
          "series": 2140,
          "hdcpSeries": 2581,
          "games": 3
        },
        {
          "teamId": "t9",
          "series": 2173,
          "hdcpSeries": 2578,
          "games": 3
        },
        {
          "teamId": "t10",
          "series": 2548,
          "hdcpSeries": 2701,
          "games": 3
        },
        {
          "teamId": "t11",
          "series": 2535,
          "hdcpSeries": 2793,
          "games": 3
        },
        {
          "teamId": "t12",
          "series": 2508,
          "hdcpSeries": 2652,
          "games": 3
        },
        {
          "teamId": "t13",
          "series": 2829,
          "hdcpSeries": 2844,
          "games": 3
        },
        {
          "teamId": "t14",
          "series": 2335,
          "hdcpSeries": 2668,
          "games": 3
        },
        {
          "teamId": "t15",
          "series": 2553,
          "hdcpSeries": 2589,
          "games": 3
        },
        {
          "teamId": "t16",
          "series": 2197,
          "hdcpSeries": 2665,
          "games": 3
        },
        {
          "teamId": "t17",
          "series": 2113,
          "hdcpSeries": 2626,
          "games": 3
        },
        {
          "teamId": "t18",
          "series": 1748,
          "hdcpSeries": 2564,
          "games": 3
        },
        {
          "teamId": "t19",
          "series": 2438,
          "hdcpSeries": 2711,
          "games": 3
        },
        {
          "teamId": "t20",
          "series": 2168,
          "hdcpSeries": 2501,
          "games": 3
        },
        {
          "teamId": "t21",
          "series": 2212,
          "hdcpSeries": 2560,
          "games": 3
        },
        {
          "teamId": "t22",
          "series": 2389,
          "hdcpSeries": 2644,
          "games": 3
        },
        {
          "teamId": "t23",
          "series": 2123,
          "hdcpSeries": 2744,
          "games": 3
        },
        {
          "teamId": "t24",
          "series": 2587,
          "hdcpSeries": 2617,
          "games": 3
        }
      ],
      "matches": [
        {
          "homeTeamId": "t11",
          "awayTeamId": "t5",
          "lanes": "1-2",
          "homePoints": 3,
          "awayPoints": 1,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t7",
          "lanes": "3-4",
          "homePoints": 2,
          "awayPoints": 2,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t1",
          "lanes": "5-6",
          "homePoints": 3,
          "awayPoints": 1,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t3",
          "lanes": "7-8",
          "homePoints": 2,
          "awayPoints": 2,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t20",
          "lanes": "9-10",
          "homePoints": 3,
          "awayPoints": 1,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t18",
          "lanes": "11-12",
          "homePoints": 2.5,
          "awayPoints": 1.5,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t24",
          "lanes": "13-14",
          "homePoints": 1,
          "awayPoints": 3,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t22",
          "lanes": "15-16",
          "homePoints": 2.5,
          "awayPoints": 1.5,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t21",
          "lanes": "17-18",
          "homePoints": 3,
          "awayPoints": 1,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t23",
          "lanes": "19-20",
          "homePoints": 1,
          "awayPoints": 3,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t16",
          "awayTeamId": "t17",
          "lanes": "21-22",
          "homePoints": 2,
          "awayPoints": 2,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        },
        {
          "homeTeamId": "t14",
          "awayTeamId": "t19",
          "lanes": "23-24",
          "homePoints": 1,
          "awayPoints": 3,
          "note": "Totals only: the 11/24 sheet was not to hand, so this night’s points, pins and handicap pins are worked out from the 12/1 standings."
        }
      ]
    },
    {
      "number": 12,
      "date": "2026-12-01",
      "scores": [
        {
          "playerId": "p2",
          "games": [
            205,
            161,
            135
          ]
        },
        {
          "playerId": "p4",
          "games": [
            126,
            166,
            153
          ]
        },
        {
          "playerId": "p98",
          "games": [
            158,
            169,
            164
          ]
        },
        {
          "playerId": "p3",
          "games": [
            189,
            166,
            171
          ]
        },
        {
          "playerId": "p5",
          "games": [
            209,
            201,
            237
          ]
        },
        {
          "playerId": "p7",
          "games": [
            205,
            182,
            194
          ]
        },
        {
          "playerId": "p8",
          "games": [
            184,
            191,
            244
          ]
        },
        {
          "playerId": "p99",
          "games": [
            236,
            202,
            217
          ]
        },
        {
          "playerId": "p9",
          "games": [
            197,
            232,
            230
          ]
        },
        {
          "playerId": "p10",
          "games": [
            257,
            256,
            207
          ]
        },
        {
          "playerId": "p11",
          "games": [
            202,
            156,
            164
          ]
        },
        {
          "playerId": "p12",
          "games": [
            224,
            209,
            224
          ]
        },
        {
          "playerId": "p13",
          "games": [
            174,
            128,
            141
          ]
        },
        {
          "playerId": "p14",
          "games": [
            177,
            201,
            195
          ]
        },
        {
          "playerId": "p15",
          "games": [
            201,
            194,
            233
          ]
        },
        {
          "playerId": "p16",
          "games": [
            265,
            226,
            232
          ]
        },
        {
          "playerId": "p18",
          "games": [
            153,
            187,
            110
          ]
        },
        {
          "playerId": "p19",
          "games": [
            181,
            160,
            186
          ]
        },
        {
          "playerId": "p20",
          "games": [
            172,
            164,
            180
          ]
        },
        {
          "playerId": "p112",
          "games": [
            179,
            197,
            194
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            246,
            228,
            197
          ]
        },
        {
          "playerId": "p22",
          "games": [
            214,
            247,
            258
          ]
        },
        {
          "playerId": "p23",
          "games": [
            174,
            228,
            209
          ]
        },
        {
          "playerId": "p24",
          "games": [
            245,
            245,
            193
          ]
        },
        {
          "playerId": "p29",
          "games": [
            202,
            172,
            171
          ]
        },
        {
          "playerId": "p101",
          "games": [
            201,
            201,
            176
          ]
        },
        {
          "playerId": "p31",
          "games": [
            183,
            183,
            183
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p97",
          "games": [
            203,
            227,
            206
          ],
          "teamId": "t7"
        },
        {
          "playerId": "p25",
          "games": [
            193,
            193,
            193
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p27",
          "games": [
            189,
            127,
            167
          ]
        },
        {
          "playerId": "p28",
          "games": [
            162,
            123,
            146
          ]
        },
        {
          "playerId": "p26",
          "games": [
            151,
            123,
            158
          ]
        },
        {
          "playerId": "p33",
          "games": [
            227,
            172,
            191
          ]
        },
        {
          "playerId": "p34",
          "games": [
            191,
            195,
            245
          ]
        },
        {
          "playerId": "p35",
          "games": [
            180,
            175,
            168
          ]
        },
        {
          "playerId": "p36",
          "games": [
            173,
            179,
            147
          ]
        },
        {
          "playerId": "p38",
          "games": [
            191,
            169,
            222
          ]
        },
        {
          "playerId": "p40",
          "games": [
            164,
            190,
            258
          ]
        },
        {
          "playerId": "p124",
          "games": [
            187,
            225,
            194
          ],
          "teamId": "t10"
        },
        {
          "playerId": "p108",
          "games": [
            233,
            220,
            183
          ],
          "teamId": "t10"
        },
        {
          "playerId": "p44",
          "games": [
            169,
            233,
            257
          ]
        },
        {
          "playerId": "p41",
          "games": [
            229,
            168,
            245
          ]
        },
        {
          "playerId": "p43",
          "games": [
            208,
            247,
            214
          ]
        },
        {
          "playerId": "p102",
          "games": [
            159,
            153,
            176
          ]
        },
        {
          "playerId": "p45",
          "games": [
            162,
            171,
            194
          ]
        },
        {
          "playerId": "p47",
          "games": [
            208,
            208,
            208
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p48",
          "games": [
            195,
            254,
            233
          ]
        },
        {
          "playerId": "p46",
          "games": [
            171,
            212,
            172
          ]
        },
        {
          "playerId": "p49",
          "games": [
            226,
            225,
            242
          ]
        },
        {
          "playerId": "p50",
          "games": [
            215,
            218,
            179
          ]
        },
        {
          "playerId": "p52",
          "games": [
            238,
            254,
            168
          ]
        },
        {
          "playerId": "p100",
          "games": [
            172,
            257,
            242
          ],
          "teamId": "t13"
        },
        {
          "playerId": "p53",
          "games": [
            197,
            137,
            223
          ]
        },
        {
          "playerId": "p54",
          "games": [
            234,
            173,
            221
          ]
        },
        {
          "playerId": "p55",
          "games": [
            145,
            188,
            148
          ]
        },
        {
          "playerId": "p56",
          "games": [
            244,
            237,
            187
          ]
        },
        {
          "playerId": "p57",
          "games": [
            300,
            216,
            238
          ]
        },
        {
          "playerId": "p58",
          "games": [
            208,
            166,
            185
          ]
        },
        {
          "playerId": "p59",
          "games": [
            279,
            237,
            182
          ]
        },
        {
          "playerId": "p122",
          "games": [
            212,
            187,
            183
          ],
          "teamId": "t15"
        },
        {
          "playerId": "p61",
          "games": [
            124,
            163,
            214
          ]
        },
        {
          "playerId": "p62",
          "games": [
            139,
            144,
            170
          ]
        },
        {
          "playerId": "p63",
          "games": [
            204,
            144,
            182
          ]
        },
        {
          "playerId": "p64",
          "games": [
            182,
            181,
            168
          ]
        },
        {
          "playerId": "p66",
          "games": [
            132,
            127,
            156
          ]
        },
        {
          "playerId": "p67",
          "games": [
            178,
            150,
            184
          ]
        },
        {
          "playerId": "p68",
          "games": [
            189,
            165,
            214
          ]
        },
        {
          "playerId": "p113",
          "games": [
            222,
            194,
            215
          ],
          "teamId": "t17"
        },
        {
          "playerId": "p69",
          "games": [
            196,
            127,
            118
          ]
        },
        {
          "playerId": "p70",
          "games": [
            209,
            135,
            128
          ]
        },
        {
          "playerId": "p71",
          "games": [
            155,
            156,
            134
          ]
        },
        {
          "playerId": "p103",
          "games": [
            208,
            163,
            133
          ]
        },
        {
          "playerId": "p73",
          "games": [
            242,
            191,
            215
          ]
        },
        {
          "playerId": "p74",
          "games": [
            124,
            177,
            172
          ]
        },
        {
          "playerId": "p75",
          "games": [
            244,
            214,
            235
          ]
        },
        {
          "playerId": "p76",
          "games": [
            180,
            232,
            247
          ]
        },
        {
          "playerId": "p77",
          "games": [
            177,
            148,
            188
          ]
        },
        {
          "playerId": "p79",
          "games": [
            172,
            136,
            142
          ]
        },
        {
          "playerId": "p80",
          "games": [
            147,
            156,
            162
          ]
        },
        {
          "playerId": "p120",
          "games": [
            150,
            264,
            216
          ]
        },
        {
          "playerId": "p81",
          "games": [
            236,
            265,
            189
          ]
        },
        {
          "playerId": "p82",
          "games": [
            189,
            166,
            238
          ]
        },
        {
          "playerId": "p83",
          "games": [
            176,
            205,
            123
          ]
        },
        {
          "playerId": "p84",
          "games": [
            215,
            289,
            234
          ],
          "teamId": "t21"
        },
        {
          "playerId": "p85",
          "games": [
            188,
            201,
            235
          ]
        },
        {
          "playerId": "p86",
          "games": [
            187,
            163,
            173
          ]
        },
        {
          "playerId": "p118",
          "games": [
            218,
            225,
            201
          ]
        },
        {
          "playerId": "p88",
          "games": [
            194,
            218,
            171
          ]
        },
        {
          "playerId": "p90",
          "games": [
            136,
            144,
            142
          ]
        },
        {
          "playerId": "p91",
          "games": [
            179,
            127,
            165
          ]
        },
        {
          "playerId": "p92",
          "games": [
            150,
            165,
            181
          ]
        },
        {
          "playerId": "p127",
          "games": [
            213,
            181,
            180
          ],
          "teamId": "t23"
        },
        {
          "playerId": "p93",
          "games": [
            200,
            204,
            226
          ]
        },
        {
          "playerId": "p94",
          "games": [
            204,
            268,
            213
          ]
        },
        {
          "playerId": "p95",
          "games": [
            172,
            216,
            245
          ]
        },
        {
          "playerId": "p96",
          "games": [
            278,
            232,
            202
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t18",
          "awayTeamId": "t20",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t14",
          "awayTeamId": "t16",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t24",
          "awayTeamId": "t22",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t10",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t17",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t7",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t21",
          "awayTeamId": "t23",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t3",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t2",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t15",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t6",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t11",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 13,
      "date": "2026-12-08",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            146,
            212,
            173
          ]
        },
        {
          "playerId": "p2",
          "games": [
            142,
            142,
            142
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p98",
          "games": [
            196,
            166,
            125
          ]
        },
        {
          "playerId": "p3",
          "games": [
            199,
            169,
            182
          ]
        },
        {
          "playerId": "p5",
          "games": [
            181,
            236,
            220
          ]
        },
        {
          "playerId": "p6",
          "games": [
            234,
            162,
            195
          ]
        },
        {
          "playerId": "p7",
          "games": [
            136,
            157,
            179
          ]
        },
        {
          "playerId": "p99",
          "games": [
            135,
            215,
            196
          ]
        },
        {
          "playerId": "p9",
          "games": [
            201,
            192,
            195
          ]
        },
        {
          "playerId": "p10",
          "games": [
            217,
            217,
            211
          ]
        },
        {
          "playerId": "p11",
          "games": [
            231,
            209,
            213
          ]
        },
        {
          "playerId": "p12",
          "games": [
            257,
            175,
            190
          ]
        },
        {
          "playerId": "p13",
          "games": [
            163,
            171,
            155
          ]
        },
        {
          "playerId": "p14",
          "games": [
            256,
            226,
            188
          ]
        },
        {
          "playerId": "p15",
          "games": [
            225,
            248,
            244
          ]
        },
        {
          "playerId": "p16",
          "games": [
            231,
            246,
            216
          ]
        },
        {
          "playerId": "p18",
          "games": [
            135,
            169,
            136
          ]
        },
        {
          "playerId": "p20",
          "games": [
            181,
            171,
            143
          ]
        },
        {
          "playerId": "p112",
          "games": [
            164,
            203,
            247
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p127",
          "games": [
            216,
            192,
            259
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p21",
          "games": [
            215,
            215,
            215
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p22",
          "games": [
            199,
            204,
            199
          ]
        },
        {
          "playerId": "p23",
          "games": [
            201,
            209,
            244
          ]
        },
        {
          "playerId": "p24",
          "games": [
            223,
            237,
            258
          ]
        },
        {
          "playerId": "p30",
          "games": [
            155,
            144,
            184
          ]
        },
        {
          "playerId": "p29",
          "games": [
            152,
            152,
            152
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p101",
          "games": [
            171,
            171,
            171
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p31",
          "games": [
            178,
            242,
            144
          ]
        },
        {
          "playerId": "p25",
          "games": [
            180,
            158,
            194
          ]
        },
        {
          "playerId": "p27",
          "games": [
            197,
            174,
            150
          ]
        },
        {
          "playerId": "p28",
          "games": [
            121,
            191,
            198
          ]
        },
        {
          "playerId": "p26",
          "games": [
            149,
            149,
            149
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p33",
          "games": [
            166,
            160,
            171
          ]
        },
        {
          "playerId": "p34",
          "games": [
            152,
            245,
            136
          ]
        },
        {
          "playerId": "p35",
          "games": [
            144,
            224,
            191
          ]
        },
        {
          "playerId": "p36",
          "games": [
            180,
            236,
            181
          ]
        },
        {
          "playerId": "p37",
          "games": [
            194,
            159,
            203
          ]
        },
        {
          "playerId": "p38",
          "games": [
            159,
            192,
            203
          ]
        },
        {
          "playerId": "p39",
          "games": [
            214,
            191,
            223
          ]
        },
        {
          "playerId": "p40",
          "games": [
            216,
            212,
            204
          ]
        },
        {
          "playerId": "p44",
          "games": [
            237,
            201,
            193
          ]
        },
        {
          "playerId": "p41",
          "games": [
            158,
            195,
            155
          ]
        },
        {
          "playerId": "p43",
          "games": [
            199,
            212,
            185
          ]
        },
        {
          "playerId": "p102",
          "games": [
            137,
            212,
            191
          ]
        },
        {
          "playerId": "p45",
          "games": [
            166,
            156,
            192
          ]
        },
        {
          "playerId": "p47",
          "games": [
            200,
            257,
            226
          ]
        },
        {
          "playerId": "p48",
          "games": [
            199,
            206,
            195
          ]
        },
        {
          "playerId": "p46",
          "games": [
            189,
            226,
            226
          ]
        },
        {
          "playerId": "p49",
          "games": [
            232,
            226,
            213
          ]
        },
        {
          "playerId": "p50",
          "games": [
            224,
            216,
            201
          ]
        },
        {
          "playerId": "p51",
          "games": [
            248,
            215,
            214
          ]
        },
        {
          "playerId": "p52",
          "games": [
            203,
            222,
            246
          ]
        },
        {
          "playerId": "p53",
          "games": [
            139,
            159,
            156
          ]
        },
        {
          "playerId": "p54",
          "games": [
            187,
            246,
            246
          ]
        },
        {
          "playerId": "p55",
          "games": [
            225,
            170,
            156
          ]
        },
        {
          "playerId": "p56",
          "games": [
            180,
            180,
            204
          ]
        },
        {
          "playerId": "p57",
          "games": [
            206,
            206,
            206
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p58",
          "games": [
            205,
            205,
            205
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p59",
          "games": [
            245,
            259,
            221
          ]
        },
        {
          "playerId": "p109",
          "games": [
            268,
            222,
            279
          ]
        },
        {
          "playerId": "p61",
          "games": [
            121,
            146,
            138
          ]
        },
        {
          "playerId": "p62",
          "games": [
            146,
            161,
            123
          ]
        },
        {
          "playerId": "p63",
          "games": [
            162,
            174,
            203
          ]
        },
        {
          "playerId": "p64",
          "games": [
            192,
            193,
            154
          ]
        },
        {
          "playerId": "p65",
          "games": [
            171,
            133,
            174
          ]
        },
        {
          "playerId": "p66",
          "games": [
            181,
            173,
            157
          ]
        },
        {
          "playerId": "p67",
          "games": [
            169,
            165,
            149
          ]
        },
        {
          "playerId": "p68",
          "games": [
            224,
            238,
            234
          ]
        },
        {
          "playerId": "p69",
          "games": [
            117,
            110,
            125
          ]
        },
        {
          "playerId": "p70",
          "games": [
            107,
            148,
            131
          ]
        },
        {
          "playerId": "p71",
          "games": [
            210,
            126,
            177
          ]
        },
        {
          "playerId": "p103",
          "games": [
            175,
            175,
            158
          ]
        },
        {
          "playerId": "p73",
          "games": [
            233,
            197,
            192
          ]
        },
        {
          "playerId": "p74",
          "games": [
            202,
            157,
            146
          ]
        },
        {
          "playerId": "p75",
          "games": [
            189,
            198,
            189
          ]
        },
        {
          "playerId": "p76",
          "games": [
            214,
            184,
            235
          ]
        },
        {
          "playerId": "p79",
          "games": [
            149,
            184,
            155
          ]
        },
        {
          "playerId": "p80",
          "games": [
            200,
            191,
            161
          ]
        },
        {
          "playerId": "p105",
          "games": [
            230,
            189,
            255
          ]
        },
        {
          "playerId": "p120",
          "games": [
            180,
            234,
            244
          ]
        },
        {
          "playerId": "p81",
          "games": [
            225,
            199,
            238
          ]
        },
        {
          "playerId": "p82",
          "games": [
            199,
            171,
            205
          ]
        },
        {
          "playerId": "p83",
          "games": [
            203,
            138,
            179
          ]
        },
        {
          "playerId": "p106",
          "games": [
            221,
            132,
            267
          ]
        },
        {
          "playerId": "p85",
          "games": [
            258,
            227,
            201
          ]
        },
        {
          "playerId": "p86",
          "games": [
            154,
            136,
            164
          ]
        },
        {
          "playerId": "p118",
          "games": [
            196,
            152,
            225
          ]
        },
        {
          "playerId": "p88",
          "games": [
            202,
            214,
            191
          ]
        },
        {
          "playerId": "p89",
          "games": [
            178,
            183,
            159
          ]
        },
        {
          "playerId": "p90",
          "games": [
            114,
            148,
            147
          ]
        },
        {
          "playerId": "p91",
          "games": [
            168,
            169,
            221
          ]
        },
        {
          "playerId": "p92",
          "games": [
            158,
            176,
            193
          ]
        },
        {
          "playerId": "p93",
          "games": [
            213,
            257,
            197
          ]
        },
        {
          "playerId": "p94",
          "games": [
            202,
            218,
            248
          ]
        },
        {
          "playerId": "p95",
          "games": [
            279,
            220,
            237
          ]
        },
        {
          "playerId": "p96",
          "games": [
            200,
            257,
            224
          ]
        }
      ],
      "matches": [
        {
          "homeTeamId": "t24",
          "awayTeamId": "t14",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t12",
          "awayTeamId": "t22",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t10",
          "awayTeamId": "t20",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t18",
          "awayTeamId": "t16",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t23",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t21",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t19",
          "awayTeamId": "t1",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t17",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t13",
          "awayTeamId": "t8",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t11",
          "awayTeamId": "t6",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t9",
          "awayTeamId": "t4",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t15",
          "awayTeamId": "t2",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 14,
      "date": "2026-12-15",
      "scores": [
        {
          "playerId": "p2",
          "games": [
            165,
            145,
            141
          ]
        },
        {
          "playerId": "p4",
          "games": [
            156,
            182,
            135
          ]
        },
        {
          "playerId": "p98",
          "games": [
            198,
            172,
            189
          ]
        },
        {
          "playerId": "p3",
          "games": [
            147,
            148,
            164
          ]
        },
        {
          "playerId": "p6",
          "games": [
            128,
            195,
            202
          ]
        },
        {
          "playerId": "p7",
          "games": [
            177,
            159,
            147
          ]
        },
        {
          "playerId": "p8",
          "games": [
            220,
            205,
            226
          ]
        },
        {
          "playerId": "p99",
          "games": [
            221,
            149,
            156
          ]
        },
        {
          "playerId": "p9",
          "games": [
            199,
            256,
            212
          ]
        },
        {
          "playerId": "p10",
          "games": [
            181,
            237,
            235
          ]
        },
        {
          "playerId": "p11",
          "games": [
            227,
            247,
            218
          ]
        },
        {
          "playerId": "p12",
          "games": [
            232,
            204,
            237
          ]
        },
        {
          "playerId": "p13",
          "games": [
            155,
            170,
            194
          ]
        },
        {
          "playerId": "p14",
          "games": [
            211,
            178,
            165
          ]
        },
        {
          "playerId": "p15",
          "games": [
            217,
            233,
            200
          ]
        },
        {
          "playerId": "p16",
          "games": [
            194,
            246,
            246
          ]
        },
        {
          "playerId": "p18",
          "games": [
            162,
            170,
            137
          ]
        },
        {
          "playerId": "p20",
          "games": [
            169,
            170,
            221
          ]
        },
        {
          "playerId": "p21",
          "games": [
            222,
            247,
            244
          ]
        },
        {
          "playerId": "p22",
          "games": [
            225,
            171,
            247
          ]
        },
        {
          "playerId": "p24",
          "games": [
            234,
            223,
            204
          ]
        },
        {
          "playerId": "p30",
          "games": [
            180,
            160,
            216
          ]
        },
        {
          "playerId": "p29",
          "games": [
            147,
            187,
            139
          ]
        },
        {
          "playerId": "p101",
          "games": [
            171,
            171,
            171
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p31",
          "games": [
            182,
            182,
            182
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p25",
          "games": [
            181,
            149,
            212
          ]
        },
        {
          "playerId": "p28",
          "games": [
            158,
            171,
            136
          ]
        },
        {
          "playerId": "p26",
          "games": [
            170,
            180,
            176
          ]
        },
        {
          "playerId": "p33",
          "games": [
            162,
            163,
            158
          ]
        },
        {
          "playerId": "p34",
          "games": [
            168,
            201,
            176
          ]
        },
        {
          "playerId": "p35",
          "games": [
            179,
            204,
            206
          ]
        },
        {
          "playerId": "p36",
          "games": [
            151,
            159,
            193
          ]
        },
        {
          "playerId": "p37",
          "games": [
            198,
            203,
            183
          ]
        },
        {
          "playerId": "p38",
          "games": [
            222,
            204,
            204
          ]
        },
        {
          "playerId": "p39",
          "games": [
            246,
            204,
            188
          ]
        },
        {
          "playerId": "p40",
          "games": [
            185,
            231,
            244
          ]
        },
        {
          "playerId": "p44",
          "games": [
            182,
            210,
            203
          ]
        },
        {
          "playerId": "p41",
          "games": [
            161,
            156,
            179
          ]
        },
        {
          "playerId": "p43",
          "games": [
            193,
            204,
            211
          ]
        },
        {
          "playerId": "p102",
          "games": [
            184,
            148,
            193
          ]
        },
        {
          "playerId": "p45",
          "games": [
            203,
            205,
            215
          ]
        },
        {
          "playerId": "p47",
          "games": [
            190,
            202,
            144
          ]
        },
        {
          "playerId": "p48",
          "games": [
            221,
            237,
            223
          ]
        },
        {
          "playerId": "p46",
          "games": [
            195,
            246,
            244
          ]
        },
        {
          "playerId": "p49",
          "games": [
            228,
            203,
            226
          ]
        },
        {
          "playerId": "p50",
          "games": [
            213,
            223,
            200
          ]
        },
        {
          "playerId": "p52",
          "games": [
            232,
            265,
            249
          ]
        },
        {
          "playerId": "p53",
          "games": [
            165,
            171,
            185
          ]
        },
        {
          "playerId": "p54",
          "games": [
            227,
            194,
            191
          ]
        },
        {
          "playerId": "p55",
          "games": [
            159,
            197,
            176
          ]
        },
        {
          "playerId": "p56",
          "games": [
            208,
            170,
            174
          ]
        },
        {
          "playerId": "p57",
          "games": [
            206,
            206,
            206
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p58",
          "games": [
            205,
            205,
            205
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p59",
          "games": [
            215,
            182,
            222
          ]
        },
        {
          "playerId": "p109",
          "games": [
            244,
            247,
            218
          ]
        },
        {
          "playerId": "p61",
          "games": [
            135,
            140,
            125
          ]
        },
        {
          "playerId": "p62",
          "games": [
            186,
            116,
            185
          ]
        },
        {
          "playerId": "p63",
          "games": [
            200,
            216,
            144
          ]
        },
        {
          "playerId": "p64",
          "games": [
            234,
            187,
            168
          ]
        },
        {
          "playerId": "p65",
          "games": [
            118,
            188,
            198
          ]
        },
        {
          "playerId": "p66",
          "games": [
            132,
            171,
            175
          ]
        },
        {
          "playerId": "p67",
          "games": [
            170,
            194,
            147
          ]
        },
        {
          "playerId": "p69",
          "games": [
            111,
            161,
            128
          ]
        },
        {
          "playerId": "p71",
          "games": [
            139,
            135,
            165
          ]
        },
        {
          "playerId": "p72",
          "games": [
            130,
            179,
            167
          ]
        },
        {
          "playerId": "p103",
          "games": [
            181,
            173,
            180
          ]
        },
        {
          "playerId": "p73",
          "games": [
            249,
            198,
            192
          ]
        },
        {
          "playerId": "p74",
          "games": [
            191,
            171,
            221
          ]
        },
        {
          "playerId": "p75",
          "games": [
            190,
            154,
            193
          ]
        },
        {
          "playerId": "p76",
          "games": [
            184,
            237,
            222
          ]
        },
        {
          "playerId": "p79",
          "games": [
            127,
            183,
            169
          ]
        },
        {
          "playerId": "p80",
          "games": [
            187,
            188,
            147
          ]
        },
        {
          "playerId": "p105",
          "games": [
            246,
            231,
            300
          ]
        },
        {
          "playerId": "p120",
          "games": [
            185,
            169,
            191
          ]
        },
        {
          "playerId": "p81",
          "games": [
            223,
            266,
            166
          ]
        },
        {
          "playerId": "p82",
          "games": [
            188,
            190,
            168
          ]
        },
        {
          "playerId": "p83",
          "games": [
            145,
            192,
            149
          ]
        },
        {
          "playerId": "p106",
          "games": [
            119,
            141,
            142
          ]
        },
        {
          "playerId": "p86",
          "games": [
            222,
            219,
            158
          ]
        },
        {
          "playerId": "p118",
          "games": [
            211,
            199,
            136
          ]
        },
        {
          "playerId": "p88",
          "games": [
            228,
            217,
            224
          ]
        },
        {
          "playerId": "p84",
          "games": [
            183,
            239,
            245
          ]
        },
        {
          "playerId": "p89",
          "games": [
            188,
            258,
            212
          ]
        },
        {
          "playerId": "p90",
          "games": [
            142,
            159,
            131
          ]
        },
        {
          "playerId": "p93",
          "games": [
            199,
            199,
            199
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p94",
          "games": [
            183,
            196,
            212
          ]
        },
        {
          "playerId": "p95",
          "games": [
            161,
            226,
            216
          ]
        },
        {
          "playerId": "p96",
          "games": [
            200,
            235,
            226
          ]
        },
        {
          "playerId": "p119",
          "games": [
            202,
            274,
            238
          ],
          "teamId": "t6"
        },
        {
          "playerId": "p128",
          "games": [
            176,
            187,
            224
          ],
          "teamId": "t8"
        },
        {
          "playerId": "p129",
          "games": [
            191,
            214,
            204
          ],
          "teamId": "t13"
        },
        {
          "playerId": "p130",
          "games": [
            190,
            160,
            244
          ],
          "teamId": "t17"
        },
        {
          "playerId": "p131",
          "games": [
            322,
            369,
            402
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p132",
          "games": [
            325,
            401,
            457
          ],
          "teamId": "t23"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t2",
          "awayTeamId": "t17",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t19",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t6",
          "awayTeamId": "t21",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t23",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t18",
          "awayTeamId": "t9",
          "lanes": "9-10"
        },
        {
          "homeTeamId": "t20",
          "awayTeamId": "t11",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t22",
          "awayTeamId": "t13",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t24",
          "awayTeamId": "t15",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t10",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t12",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t14",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t16",
          "lanes": "23-24"
        }
      ]
    },
    {
      "number": 15,
      "date": "2026-12-22",
      "scores": [
        {
          "playerId": "p1",
          "games": [
            146,
            168,
            171
          ]
        },
        {
          "playerId": "p4",
          "games": [
            145,
            132,
            183
          ]
        },
        {
          "playerId": "p98",
          "games": [
            235,
            207,
            175
          ]
        },
        {
          "playerId": "p3",
          "games": [
            170,
            186,
            140
          ]
        },
        {
          "playerId": "p5",
          "games": [
            210,
            161,
            193
          ]
        },
        {
          "playerId": "p6",
          "games": [
            182,
            169,
            155
          ]
        },
        {
          "playerId": "p7",
          "games": [
            194,
            151,
            217
          ]
        },
        {
          "playerId": "p99",
          "games": [
            189,
            200,
            194
          ]
        },
        {
          "playerId": "p9",
          "games": [
            249,
            237,
            170
          ]
        },
        {
          "playerId": "p10",
          "games": [
            227,
            249,
            215
          ]
        },
        {
          "playerId": "p11",
          "games": [
            172,
            278,
            204
          ]
        },
        {
          "playerId": "p12",
          "games": [
            223,
            269,
            258
          ]
        },
        {
          "playerId": "p13",
          "games": [
            151,
            129,
            133
          ]
        },
        {
          "playerId": "p14",
          "games": [
            191,
            186,
            259
          ]
        },
        {
          "playerId": "p15",
          "games": [
            199,
            194,
            223
          ]
        },
        {
          "playerId": "p16",
          "games": [
            221,
            258,
            191
          ]
        },
        {
          "playerId": "p18",
          "games": [
            127,
            157,
            157
          ]
        },
        {
          "playerId": "p20",
          "games": [
            116,
            149,
            182
          ]
        },
        {
          "playerId": "p21",
          "games": [
            261,
            278,
            232
          ]
        },
        {
          "playerId": "p22",
          "games": [
            232,
            226,
            224
          ]
        },
        {
          "playerId": "p24",
          "games": [
            279,
            225,
            202
          ]
        },
        {
          "playerId": "p30",
          "games": [
            176,
            169,
            217
          ]
        },
        {
          "playerId": "p29",
          "games": [
            128,
            150,
            161
          ]
        },
        {
          "playerId": "p101",
          "games": [
            171,
            171,
            171
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p31",
          "games": [
            182,
            182,
            182
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p27",
          "games": [
            112,
            163,
            141
          ]
        },
        {
          "playerId": "p28",
          "games": [
            147,
            127,
            162
          ]
        },
        {
          "playerId": "p26",
          "games": [
            182,
            144,
            169
          ]
        },
        {
          "playerId": "p33",
          "games": [
            173,
            157,
            162
          ]
        },
        {
          "playerId": "p34",
          "games": [
            195,
            276,
            216
          ]
        },
        {
          "playerId": "p35",
          "games": [
            193,
            169,
            173
          ]
        },
        {
          "playerId": "p36",
          "games": [
            173,
            173,
            173
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p37",
          "games": [
            179,
            213,
            237
          ]
        },
        {
          "playerId": "p38",
          "games": [
            193,
            213,
            243
          ]
        },
        {
          "playerId": "p39",
          "games": [
            208,
            202,
            258
          ]
        },
        {
          "playerId": "p40",
          "games": [
            242,
            245,
            237
          ]
        },
        {
          "playerId": "p44",
          "games": [
            176,
            228,
            232
          ]
        },
        {
          "playerId": "p43",
          "games": [
            173,
            249,
            237
          ]
        },
        {
          "playerId": "p102",
          "games": [
            151,
            210,
            191
          ]
        },
        {
          "playerId": "p45",
          "games": [
            172,
            172,
            172
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p47",
          "games": [
            267,
            175,
            245
          ]
        },
        {
          "playerId": "p48",
          "games": [
            200,
            160,
            243
          ]
        },
        {
          "playerId": "p46",
          "games": [
            157,
            166,
            199
          ]
        },
        {
          "playerId": "p49",
          "games": [
            228,
            211,
            247
          ]
        },
        {
          "playerId": "p50",
          "games": [
            215,
            201,
            236
          ]
        },
        {
          "playerId": "p52",
          "games": [
            269,
            188,
            216
          ]
        },
        {
          "playerId": "p53",
          "games": [
            142,
            165,
            161
          ]
        },
        {
          "playerId": "p54",
          "games": [
            204,
            204,
            204
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p55",
          "games": [
            157,
            187,
            150
          ]
        },
        {
          "playerId": "p56",
          "games": [
            200,
            206,
            238
          ]
        },
        {
          "playerId": "p61",
          "games": [
            170,
            158,
            113
          ]
        },
        {
          "playerId": "p62",
          "games": [
            128,
            189,
            145
          ]
        },
        {
          "playerId": "p63",
          "games": [
            177,
            177,
            177
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p64",
          "games": [
            194,
            238,
            192
          ]
        },
        {
          "playerId": "p66",
          "games": [
            181,
            149,
            173
          ]
        },
        {
          "playerId": "p67",
          "games": [
            145,
            157,
            190
          ]
        },
        {
          "playerId": "p69",
          "games": [
            155,
            149,
            120
          ]
        },
        {
          "playerId": "p71",
          "games": [
            124,
            149,
            124
          ]
        },
        {
          "playerId": "p72",
          "games": [
            198,
            178,
            171
          ]
        },
        {
          "playerId": "p103",
          "games": [
            169,
            159,
            181
          ]
        },
        {
          "playerId": "p73",
          "games": [
            224,
            190,
            203
          ]
        },
        {
          "playerId": "p74",
          "games": [
            183,
            207,
            134
          ]
        },
        {
          "playerId": "p75",
          "games": [
            267,
            187,
            279
          ]
        },
        {
          "playerId": "p76",
          "games": [
            218,
            237,
            226
          ]
        },
        {
          "playerId": "p77",
          "games": [
            157,
            144,
            166
          ]
        },
        {
          "playerId": "p79",
          "games": [
            143,
            185,
            121
          ]
        },
        {
          "playerId": "p80",
          "games": [
            170,
            211,
            186
          ]
        },
        {
          "playerId": "p120",
          "games": [
            225,
            182,
            170
          ]
        },
        {
          "playerId": "p81",
          "games": [
            279,
            211,
            202
          ]
        },
        {
          "playerId": "p82",
          "games": [
            177,
            177,
            177
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p83",
          "games": [
            204,
            223,
            141
          ]
        },
        {
          "playerId": "p106",
          "games": [
            135,
            138,
            141
          ]
        },
        {
          "playerId": "p85",
          "games": [
            201,
            180,
            201
          ]
        },
        {
          "playerId": "p86",
          "games": [
            204,
            216,
            211
          ]
        },
        {
          "playerId": "p118",
          "games": [
            205,
            204,
            203
          ]
        },
        {
          "playerId": "p84",
          "games": [
            214,
            214,
            246
          ]
        },
        {
          "playerId": "p89",
          "games": [
            175,
            171,
            163
          ]
        },
        {
          "playerId": "p90",
          "games": [
            127,
            142,
            181
          ]
        },
        {
          "playerId": "p91",
          "games": [
            202,
            163,
            162
          ]
        },
        {
          "playerId": "p93",
          "games": [
            199,
            199,
            199
          ],
          "blind": true,
          "inAverage": false
        },
        {
          "playerId": "p94",
          "games": [
            247,
            206,
            208
          ]
        },
        {
          "playerId": "p95",
          "games": [
            212,
            249,
            234
          ]
        },
        {
          "playerId": "p96",
          "games": [
            224,
            208,
            225
          ]
        },
        {
          "playerId": "p133",
          "games": [
            198,
            162,
            192
          ],
          "teamId": "t6"
        },
        {
          "playerId": "p134",
          "games": [
            133,
            213,
            168
          ],
          "teamId": "t8"
        },
        {
          "playerId": "p135",
          "games": [
            165,
            131,
            201
          ],
          "teamId": "t11"
        },
        {
          "playerId": "p136",
          "games": [
            196,
            236,
            171
          ],
          "teamId": "t13"
        },
        {
          "playerId": "p137",
          "games": [
            202,
            202,
            150
          ],
          "teamId": "t23"
        },
        {
          "playerId": "p138",
          "games": [
            427,
            451,
            437
          ],
          "teamId": "t5"
        },
        {
          "playerId": "p139",
          "games": [
            409,
            423,
            402
          ],
          "teamId": "t17"
        }
      ],
      "matches": [
        {
          "homeTeamId": "t6",
          "awayTeamId": "t23",
          "lanes": "1-2"
        },
        {
          "homeTeamId": "t8",
          "awayTeamId": "t21",
          "lanes": "3-4"
        },
        {
          "homeTeamId": "t2",
          "awayTeamId": "t19",
          "lanes": "5-6"
        },
        {
          "homeTeamId": "t4",
          "awayTeamId": "t17",
          "lanes": "7-8"
        },
        {
          "homeTeamId": "t22",
          "awayTeamId": "t15",
          "lanes": "9-10",
          "homePoints": 4,
          "awayPoints": 0,
          "note": "Nutz Out Da Back did not bowl; Bowling Buddies were given all 4 points."
        },
        {
          "homeTeamId": "t24",
          "awayTeamId": "t13",
          "lanes": "11-12"
        },
        {
          "homeTeamId": "t18",
          "awayTeamId": "t11",
          "lanes": "13-14"
        },
        {
          "homeTeamId": "t20",
          "awayTeamId": "t9",
          "lanes": "15-16"
        },
        {
          "homeTeamId": "t7",
          "awayTeamId": "t14",
          "lanes": "17-18"
        },
        {
          "homeTeamId": "t5",
          "awayTeamId": "t16",
          "lanes": "19-20"
        },
        {
          "homeTeamId": "t3",
          "awayTeamId": "t10",
          "lanes": "21-22"
        },
        {
          "homeTeamId": "t1",
          "awayTeamId": "t12",
          "lanes": "23-24"
        }
      ]
    }
  ]
};
