
const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));

// Serve the ApexBot website.
app.use(express.static(path.join(__dirname, "public")));

// Handle messages sent by the chat interface.
app.post("/api/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();

  const mode = String(req.body?.mode || "Auto");

  if (!message) {
    return res.status(400).json({
      error: "Please enter a message."
    });
  }

  // AI connection settings.
  const endpoint = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;

  // If no AI service is connected yet.
  if (!endpoint || !apiKey) {
    return res.json({
      reply:
        "Welcome to ApexBot! Your website is running, " +
        "but its AI service has not been connected yet. " +
        "A parent or teacher can help connect an AI service " +
        "using private server settings."
    });
  }

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },

      body: JSON.stringify({
        message,
        mode
      })
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(502).json({
        error: "The AI service returned an error."
      });
    }

    const reply =
      data.reply ||
      data.output ||
      data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "The AI response was not recognised."
      });
    }

    res.json({
      reply: String(reply)
    });

  } catch (error) {
    console.error("AI request failed:", error.message);

    res.status(502).json({
      error: "Could not contact the AI service."
    });
  }
});

// Open the main website.
app.get("*", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "index.html")
  );
});

// Start the server.
app.listen(PORT, () => {
  console.log(`ApexBot is running on port ${PORT}`);
});

