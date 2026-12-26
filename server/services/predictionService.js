
const Ball = require("../models/Ball");
const Prediction = require("../models/Prediction");

const getBucket = (runs) => {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
};

const getPoints = (predictedBucket, actualBucket) => {
  if (predictedBucket === actualBucket) {
    return 10;
  }

  const buckets = ["0-5", "6-10", "11+"];

  const predictedIndex = buckets.indexOf(predictedBucket);
  const actualIndex = buckets.indexOf(actualBucket);

  if (Math.abs(predictedIndex - actualIndex) === 1) {
    return 3;
  }

  return 0;
};

const scoreCompletedOver = async ({
  matchId,
  cycle,
  innings,
  over
}) => {
  // Calculate total runs in this over.
  const result = await Ball.aggregate([
    {
      $match: {
        matchId,
        cycle,
        innings,
        over
      }
    },
    {
      $group: {
        _id: null,
        actualRuns: {
          $sum: "$runs.total"
        }
      }
    }
  ]);

  const actualRuns = result[0]?.actualRuns || 0;
  const actualBucket = getBucket(actualRuns);

  // Find predictions that have not been scored.
  const predictions = await Prediction.find({
    matchId,
    cycle,
    innings,
    over,
    isScored: false
  });

  let scoredCount = 0;

  for (const prediction of predictions) {
    const points = getPoints(
      prediction.bucket,
      actualBucket
    );

    // Score each prediction only once.
    const updated = await Prediction.updateOne(
      {
        _id: prediction._id,
        isScored: false
      },
      {
        $set: {
          actualRuns,
          points,
          isScored: true
        }
      }
    );

    if (updated.modifiedCount > 0) {
      scoredCount++;
    }
  }

  console.log(
    `Prediction scoring: ${matchId}, Cycle ${cycle}, Innings ${innings}, Over ${over}, Runs ${actualRuns}, Scored ${scoredCount}`
  );

  return {
    actualRuns,
    actualBucket,
    scoredCount
  };
};

module.exports = {
  scoreCompletedOver
};
