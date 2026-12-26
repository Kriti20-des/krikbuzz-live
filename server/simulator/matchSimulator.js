
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const { publishBall } = require("../realtime/liveHub");
const { scoreCompletedOver } = require("../services/predictionService");
const { generateCommentaryAsync } = require("../services/commentaryService");

let simulatorRunning = false;

// Demo players
const PLAYERS = {
  MUM: [
    "Rohit Sharma",
    "Suryakumar Yadav",
    "Virat Kohli",
    "Shubman Gill",
    "Hardik Pandya",
    "Rishabh Pant",
  ],

  DEL: [
    "Jasprit Bumrah",
    "Mohammed Shami",
    "Arshdeep Singh",
    "Kuldeep Yadav",
    "Axar Patel",
  ],
};

const randomItem = (items) => {
  return items[Math.floor(Math.random() * items.length)];
};

// Generate a random cricket delivery
const generateDelivery = () => {
  const chance = Math.random();

  // Wide delivery
  if (chance < 0.06) {
    return {
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: "wide",
      isLegal: false,
      isWicket: false,
    };
  }

  // No-ball delivery
  if (chance < 0.09) {
    return {
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: "no-ball",
      isLegal: false,
      isWicket: false,
    };
  }

  // Bye
  if (chance < 0.13) {
    return {
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: "bye",
      isLegal: true,
      isWicket: false,
    };
  }

  // Leg-bye
  if (chance < 0.18) {
    return {
      batsmanRuns: 0,
      extraRuns: 1,
      extraType: "leg-bye",
      isLegal: true,
      isWicket: false,
    };
  }

  // Wicket
  if (chance < 0.23) {
    return {
      batsmanRuns: 0,
      extraRuns: 0,
      extraType: "none",
      isLegal: true,
      isWicket: true,
    };
  }

  // Normal delivery
  const runs = randomItem([0, 1, 1, 2, 2, 3, 4, 4, 6]);

  return {
    batsmanRuns: runs,
    extraRuns: 0,
    extraType: "none",
    isLegal: true,
    isWicket: false,
  };
};

// Create the next ball for a match
const createNextBall = async (matchId = "demo") => {
  const match = await Match.findOne({ matchId });

  if (!match) {
    console.error("Match not found:", matchId);
    return null;
  }

  const innings = match.currentInnings;
  const currentCycle = match.currentCycle || 1;

  // Calculate statistics for the current innings and cycle only.
  const stats = await Ball.aggregate([
    {
      $match: {
        matchId,
        innings,
        $expr: {
          $eq: [
            { $ifNull: ["$cycle", 1] },
            currentCycle,
          ],
        },
      },
    },
    {
      $group: {
        _id: null,

        legalBalls: {
          $sum: {
            $cond: ["$isLegal", 1, 0],
          },
        },

        wickets: {
          $sum: {
            $cond: ["$wicket.isWicket", 1, 0],
          },
        },
      },
    },
  ]);

  const currentStats = stats[0] || {
    legalBalls: 0,
    wickets: 0,
  };

  // Switch innings after 20 overs or 10 wickets.
  if (
    currentStats.legalBalls >= 120 ||
    currentStats.wickets >= 10
  ) {
    const nextInnings = innings === 1 ? 2 : 1;

    // Start a new cycle only after innings 2.
    const nextCycle =
      innings === 1
        ? currentCycle
        : currentCycle + 1;

    const battingTeam =
      nextInnings === 1 ? "MUM" : "DEL";

    const bowlingTeam =
      nextInnings === 1 ? "DEL" : "MUM";

    match.currentInnings = nextInnings;
    match.currentCycle = nextCycle;
    match.battingTeam = battingTeam;
    match.bowlingTeam = bowlingTeam;

    await match.save();

    console.log(
      `Starting innings ${nextInnings}, Cycle ${nextCycle}`
    );

    return {
      inningsChanged: true,
      innings: nextInnings,
      cycle: nextCycle,
    };
  }

  const battingTeam = match.battingTeam;
  const bowlingTeam = match.bowlingTeam;

  const delivery = generateDelivery();

  const legalBalls = currentStats.legalBalls;

  const over = Math.floor(legalBalls / 6) + 1;
  const ballInOver = (legalBalls % 6) + 1;

  const batsman = randomItem(PLAYERS[battingTeam]);
  const bowler = randomItem(PLAYERS[bowlingTeam]);

  const totalRuns =
    delivery.batsmanRuns + delivery.extraRuns;

  // Reserve a globally unique increasing sequence number.
  const updatedMatch = await Match.findOneAndUpdate(
    { matchId },
    { $inc: { lastSeq: 1 } },
    { returnDocument: "after" }
  );

  if (!updatedMatch) {
    throw new Error("Unable to reserve ball sequence");
  }

  // Save ball in MongoDB.
  const ball = await Ball.create({
    matchId,
    seq: updatedMatch.lastSeq,

    innings,
    cycle: currentCycle,
    over,
    ballInOver,

    batsman,
    bowler,

    runs: {
      batsman: delivery.batsmanRuns,
      extras: delivery.extraRuns,
      total: totalRuns,
    },

    extras: {
      type: delivery.extraType,
      runs: delivery.extraRuns,
    },

    isLegal: delivery.isLegal,

    wicket: {
      isWicket: delivery.isWicket,
      ...(delivery.isWicket
        ? {
            playerOut: batsman,
            kind: "bowled",
          }
        : {}),
    },

    commentary: "AI commentary pending...",
    commentaryStatus: "pending",
  });

  // Broadcast only after successful database save.
  publishBall(ball.toObject());

  const result = ball.toObject();

  // Generate AI commentary without blocking the live feed.
  generateCommentaryAsync(result);

  console.log(
    `Ball ${ball.seq}: Cycle ${currentCycle}, Innings ${innings}, ${over}.${ballInOver}, ${totalRuns} runs`
  );

  // Score predictions after six legal deliveries.
  if (delivery.isLegal && ballInOver === 6) {
    try {
      await scoreCompletedOver({
        matchId,
        cycle: currentCycle,
        innings,
        over,
      });
    } catch (error) {
      console.error("Prediction scoring failed:", error.message);
    }
  }

  return result;
};

const startDemoSimulator = () => {
  if (simulatorRunning) return;

  simulatorRunning = true;

  console.log("Krikbuzz live simulator started!");

  const run = async () => {
    if (!simulatorRunning) return;

    try {
      await createNextBall("demo");
    } catch (error) {
      console.error(
        "Simulator error:",
        error.message
      );
    }

    if (simulatorRunning) {
      setTimeout(run, 3000);
    }
  };

  run();
};

module.exports = {
  startDemoSimulator,
  createNextBall,
};
