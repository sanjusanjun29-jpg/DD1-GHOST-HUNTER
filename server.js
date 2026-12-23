const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "DD1 Ghost Hunter"
  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

/* DD1 INTEGRATION STATUS */

app.get("/api/integration/status", (req, res) => {
  res.json({
    ok: true,
    integrationReady: false,
    realShareChatData: false,
    fakeData: false,
    message:
      "ShareChat integration access/API credentials are not configured."
  });
});

/* DD1 INTEGRATION ENDPOINT */

app.post("/api/integration", (req, res) => {
  const {
    roomId,
    roomLink,
    event
  } = req.body || {};

  if (!roomId || !roomLink) {
    return res.status(400).json({
      ok: false,
      error: "Room ID and room link are required."
    });
  }

  console.log("DD1 Integration Request:", {
    roomId,
    roomLink,
    event,
    time: new Date().toISOString()
  });

  // IMPORTANT:
  // Do not create fake Host, Online,
  // Speakers or Comments data.

  return res.json({
    ok: true,
    roomId,
    roomLink,
    dataAvailable: false,
    host: null,
    room: null,
    activeOnline: null,
    liveSpeakers: [],
    comments: [],
    fakeData: false,
    message:
      "Integration request received. No real ShareChat data available yet."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `DD1 Ghost Hunter running on port ${PORT}`
  );
});
