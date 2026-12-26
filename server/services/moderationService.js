const Groq = require("groq-sdk");

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const moderateMessage = async (message) => {
  if (!groq) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: `
You are a chat moderation system for a cricket application.

Check the user's message for:
- Threats or encouragement of violence.
- Hate speech or targeted harassment.
- Severe personal abuse.
- Sexually explicit or exploitative content.

Ordinary cricket banter, criticism, disagreement and harmless jokes are allowed.

Return ONLY valid JSON in this exact format:
{"allowed":true,"reason":""}

If the message violates the rules:
{"allowed":false,"reason":"Short explanation"}
`
      },
      {
        role: "user",
        content: message
      }
    ]
  });

  const content = response.choices[0]?.message?.content || "";

  try {
    const result = JSON.parse(content);

    if (typeof result.allowed !== "boolean") {
      throw new Error("Invalid moderation response");
    }

    return {
      allowed: result.allowed,
      reason: result.reason || ""
    };
  } catch (error) {
    throw new Error("Unable to interpret AI moderation response");
  }
};

module.exports = { moderateMessage };
