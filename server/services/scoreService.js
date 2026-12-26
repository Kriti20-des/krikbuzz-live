
const Match = require("../models/Match");
const Ball = require("../models/Ball");

const getScoreboard = async (matchId) => {
  const match = await Match.findOne({ matchId }).lean();

  if (!match) {
    return null;
  }

  const balls = await Ball.find({ matchId, cycle: match.currentCycle})
    .sort({ seq: 1 })
    .lean();

  const inningsMap = {};

  for (const ball of balls) {
    const inningsNo = ball.innings;

    if (!inningsMap[inningsNo]) {
      inningsMap[inningsNo] = {
        innings: inningsNo,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        extras: {
          wides: 0,
          noBalls: 0,
          byes: 0,
          legByes: 0,
          total: 0
        },
        batting: {},
        bowling: {}
      };
    }

    const innings = inningsMap[inningsNo];

    innings.runs += ball.runs.total || 0;

    if (ball.wicket?.isWicket) {
      innings.wickets += 1;
    }

    if (ball.isLegal) {
      innings.legalBalls += 1;
    }

    const extraType = ball.extras?.type || "none";
    const extraRuns = ball.extras?.runs || 0;

    if (extraType !== "none") {
      innings.extras.total += extraRuns;

      if (extraType === "wide") {
        innings.extras.wides += extraRuns;
      } else if (extraType === "no-ball") {
        innings.extras.noBalls += extraRuns;
      } else if (extraType === "bye") {
        innings.extras.byes += extraRuns;
      } else if (extraType === "leg-bye") {
        innings.extras.legByes += extraRuns;
      }
    }

    // Batting scorecard
    const batsman = ball.batsman;

    if (batsman) {
      if (!innings.batting[batsman]) {
        innings.batting[batsman] = {
          name: batsman,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0
        };
      }

      const player = innings.batting[batsman];

      player.runs += ball.runs.batsman || 0;

      if (ball.isLegal) {
        player.balls += 1;
      }

      if (ball.runs.batsman === 4) player.fours += 1;
      if (ball.runs.batsman === 6) player.sixes += 1;
    }

    // Bowling scorecard
    const bowler = ball.bowler;

    if (bowler) {
      if (!innings.bowling[bowler]) {
        innings.bowling[bowler] = {
          name: bowler,
          runs: 0,
          wickets: 0,
          legalBalls: 0
        };
      }

      const player = innings.bowling[bowler];

      if (ball.isLegal) {
        player.legalBalls += 1;
      }

      // Wides and no-balls are charged to the bowler.
      if (extraType === "wide" || extraType === "no-ball") {
        player.runs += ball.runs.total || 0;
      } else {
        player.runs += ball.runs.batsman || 0;
      }

      if (
        ball.wicket?.isWicket &&
        ball.wicket.kind !== "run out"
      ) {
        player.wickets += 1;
      }
    }
  }

  const inningsScores = Object.values(inningsMap)
    .sort((a, b) => a.innings - b.innings)
    .map((innings) => {
      const completedOvers = Math.floor(innings.legalBalls / 6);
      const remainingBalls = innings.legalBalls % 6;

      const overs = `${completedOvers}.${remainingBalls}`;

      const runRate =
        innings.legalBalls > 0
          ? Number(
              (innings.runs / (innings.legalBalls / 6)).toFixed(2)
            )
          : 0;

      const bowling = Object.values(innings.bowling).map((player) => ({
        ...player,
        overs: `${Math.floor(player.legalBalls / 6)}.${player.legalBalls % 6}`,
        economy:
          player.legalBalls > 0
            ? Number(
                (player.runs / (player.legalBalls / 6)).toFixed(2)
              )
            : 0
      }));

      return {
        innings: innings.innings,
        runs: innings.runs,
        wickets: innings.wickets,
        overs,
        legalBalls: innings.legalBalls,
        runRate,
        extras: innings.extras,
        batting: Object.values(innings.batting),
        bowling
      };
    });

  return {
    match: {
      matchId: match.matchId,
      name: match.name,
      teamA: match.teamA,
      teamB: match.teamB,
      status: match.status,
      currentInnings: match.currentInnings,
      battingTeam: match.battingTeam,
      bowlingTeam: match.bowlingTeam
    },
    innings: inningsScores
  };
};

module.exports = getScoreboard;
