require("dotenv").config();

const mongoose = require("mongoose");
const Match = require("../models/Match");
const Ball = require("../models/Ball");

const seedDemoMatch = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingMatch = await Match.findOne({
      matchId: "demo",
    });

    if (existingMatch) {
      console.log("Demo match already exists.");
      return;
    }

    await Match.create({
      matchId: "demo",
      name: "Krikbuzz Live Demo Match",

      teamA: {
        name: "Mumbai Strikers",
        shortName: "MUM",
      },

      teamB: {
        name: "Delhi Warriors",
        shortName: "DEL",
      },

      status: "live",
      currentInnings: 1,

      battingTeam: "MUM",
      bowlingTeam: "DEL",

      lastSeq: 0,
      startedAt: new Date(),
    });

    console.log("Demo match created successfully!");

  } catch (error) {
    console.error("Demo match creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDemoMatch();