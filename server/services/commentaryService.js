
const Groq = require("groq-sdk");
const Ball = require("../models/Ball");

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const generateCommentary = async (ball) => {
  if (!groq) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const prompt = `
You are a professional cricket commentator.

Generate one short, engaging cricket commentary sentence
based ONLY on the following delivery information.

Innings: ${ball.innings}
Over: ${ball.over}.${ball.ballInOver}
Batsman: ${ball.batsman}
Bowler: ${ball.bowler}
Runs: ${ball.runs.total}
Batsman runs: ${ball.runs.batsman}
Extras: ${ball.runs.extras}
Wicket: ${ball.wicket.isWicket ? "Yes" : "No"}

Rules:
- Do not invent match statistics.
- Do not invent player actions.
- Do not claim a boundary unless batsman runs are 4 or 6.
- If a wicket occurred, mention the wicket.
- Return only one short commentary sentence.
`;

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    temperature: 0.7,
    messages: [
      {
        role: "user",
        content: prompt
      }
    ]
  });

  const commentary = response.choices[0]?.message?.content?.trim();

  if (!commentary) {
    throw new Error("Empty AI commentary response");
  }

  await Ball.updateOne(
    { _id: ball._id },
    {
      $set: {
        commentary,
        commentaryStatus: "completed"
      }
    }
  );

  return commentary;
};

const generateCommentaryAsync = (ball) => {
  generateCommentary(ball).catch(async (error) => {
    console.error("AI commentary failed:", error.message);

    await Ball.updateOne(
      { _id: ball._id },
      {
        $set: {
          commentaryStatus: "failed"
        }
      }
    ).catch((updateError) => {
      console.error("Commentary status update failed:", updateError.message);
    });
  });
};

module.exports = {
  generateCommentaryAsync
};
