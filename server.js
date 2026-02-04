 import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

/* 🧠 Session Memory */
let session = { intent: null };

/* 🎭 Smart Random Replies (Feels like AI) */
function smartReply(type) {
  const replies = {
    MOVIE: [
      "🎬 Nice choice! Which city are we watching in?",
      "Movie time 🍿 Tell me your city.",
      "Cinema mode on 😎 Where are you located?"
    ],
    BUS: [
      "🚌 Road trip! What's your route?",
      "From where to where?",
      "Tell me source and destination 🚍"
    ],
    TRAIN: [
      "🚆 Train journey! What's the route?",
      "Rail travel! Tell me from & to.",
      "Where are you boarding and getting down?"
    ],
    FLIGHT: [
      "✈️ Flying! From where to where?",
      "Air travel mode! Departure and arrival cities?",
      "Sky time 😄 Tell me your route."
    ]
  };

  const arr = replies[type];
  return arr[Math.floor(Math.random() * arr.length)];
}

/* 💬 CHAT ROUTE */
app.post("/chat", (req, res) => {
  const userMessage = req.body.message.toLowerCase().trim();
  console.log("User:", userMessage);
  let reply = "";

  /* STEP 1 — Detect Intent */
  if (!session.intent) {
    if (userMessage.includes("movie") || userMessage.includes("cinema")) {
      session.intent = "MOVIE";
      reply = smartReply("MOVIE");
    }
    else if (userMessage.includes("bus") || userMessage.includes("trip") || userMessage.includes("travel")) {
      session.intent = "BUS";
      reply = smartReply("BUS");
    }
    else if (userMessage.includes("train")) {
      session.intent = "TRAIN";
      reply = smartReply("TRAIN");
    }
    else if (userMessage.includes("flight") || userMessage.includes("plane")) {
      session.intent = "FLIGHT";
      reply = smartReply("FLIGHT");
    }
    else {
      reply = "I can help with movie, bus, train, or flight bookings. What do you need?";
    }
  }

  /* STEP 2 — Handle BUS */
  else if (session.intent === "BUS") {
    if (!userMessage.includes("to")) {
      reply = "Please type route like: Chennai to Madurai 🙂";
      return res.json({ reply });
    }

    const [from, to] = userMessage.split("to").map(s => s.trim());
    const bookingUrl = `https://www.redbus.in/bus-tickets/${from}-to-${to}`;
    reply = `🚌 Buses from ${from} to ${to}:<br><a href="${bookingUrl}" target="_blank">Book Bus Tickets</a>`;
    session.intent = null;
  }

  /* STEP 3 — Handle MOVIE */
  else if (session.intent === "MOVIE") {
    const city = userMessage.replace(/\s+/g, "-");
    const bookingUrl = `https://in.bookmyshow.com/${city}`;
    reply = `🎬 Movies in ${city}:<br><a href="${bookingUrl}" target="_blank">Book Movie Tickets</a>`;
    session.intent = null;
  }

  /* STEP 4 — Handle TRAIN */
  else if (session.intent === "TRAIN") {
    reply = `🚆 Book train tickets here:<br><a href="https://www.irctc.co.in" target="_blank">IRCTC Train Booking</a>`;
    session.intent = null;
  }

  /* STEP 5 — Handle FLIGHT */
  else if (session.intent === "FLIGHT") {
    reply = `✈️ Find flights here:<br><a href="https://www.makemytrip.com/flights/" target="_blank">Book Flights</a>`;
    session.intent = null;
  }

  res.json({ reply });
});

/* 🚀 START SERVER */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
