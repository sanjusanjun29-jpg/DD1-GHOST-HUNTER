const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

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
    message: "ShareChat integration access/API credentials are not configured."
  });
});

/* DD1 INTEGRATION */

app.post("/api/integration", (req, res) => {
  const { roomId, roomLink, event } = req.body || {};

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

  res.json({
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
    message: "Integration request received. No real ShareChat data available yet."
  });
});

/* TELEGRAM */

async function telegram(method, body) {
  if (!TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    }
  );

  return response.json();
}

function extractRoomId(text) {
  const match = text.match(
    /sharechat\.com\/chatroom\/([a-f0-9-]+)/i
  );

  return match ? match[1] : null;
}

async function handleTelegramMessage(message) {
  const chatId = message.chat.id;
  const text = (message.text || "").trim();

  if (text === "/start") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text:
        "👻 DD1 Ghost Hunter\n\n" +
        "Bot is connected.\n\n" +
        "Commands:\n" +
        "/status - Integration status\n" +
        "/room <ShareChat link> - Check a room\n" +
        "/help - Commands"
    });
    return;
  }

  if (text === "/help") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text:
        "DD1 Ghost Hunter Commands\n\n" +
        "/status\n" +
        "/room <ShareChat room link>\n\n" +
        "Example:\n" +
        "/room https://sharechat.com/chatroom/ROOM_ID?d=n"
    });
    return;
  }

  if (text === "/status") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text:
        "🟢 DD1 Server: Online\n" +
        "🔗 Integration endpoint: Ready\n" +
        "📡 Real ShareChat data: NO\n" +
        "🚫 Fake data: NO"
    });
    return;
  }

  if (text.startsWith("/room ")) {
    const roomLink = text.substring(6).trim();
    const roomId = extractRoomId(roomLink);

    if (!roomId) {
      await telegram("sendMessage", {
        chat_id: chatId,
        text: "❌ Valid ShareChat chatroom link not found."
      });
      return;
    }

    console.log("Telegram room request:", {
      chatId,
      roomId,
      roomLink
    });

    await telegram("sendMessage", {
      chat_id: chatId,
      text:
        "🟢 Room received.\n\n" +
        `Room ID: ${roomId}\n` +
        "📡 Real ShareChat data: NO\n" +
        "🚫 Fake data: NO\n\n" +
        "Integration access is required for real Host, Online, Speakers and Comments."
    });

    return;
  }

  await telegram("sendMessage", {
    chat_id: chatId,
    text: "Unknown command. Send /help"
  });
}

let telegramOffset = 0;

async function telegramPolling() {
  if (!TELEGRAM_BOT_TOKEN) {
    console.log("Telegram bot disabled: TELEGRAM_BOT_TOKEN not configured.");
    return;
  }

  console.log("Telegram bot polling started.");

  while (true) {
    try {
      const result = await telegram("getUpdates", {
        offset: telegramOffset,
        timeout: 30
      });

      if (result.ok && Array.isArray(result.result)) {
        for (const update of result.result) {
          telegramOffset = update.update_id + 1;

          if (update.message) {
            await handleTelegramMessage(update.message);
          }
        }
      }
    } catch (error) {
      console.error("Telegram polling error:", error.message);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DD1 Ghost Hunter running on port ${PORT}`);
  telegramPolling();
});
