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

  /*
   * No fake data is created here.
   * Real Host, Room, Online, Speakers and
   * Comments require authorized ShareChat
   * integration/API data.
   */

  res.json({
    ok: true,
    roomId: roomId,
    roomLink: roomLink,
    dataAvailable: false,
    message:
      "Integration request received. No real ShareChat data available yet."
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `DD1 Ghost Hunter running on port ${PORT}`
  );
});
