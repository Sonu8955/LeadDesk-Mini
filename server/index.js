
const dns = require("node:dns");

// DNS configuration
dns.setServers(["10.133.243.105"]);

require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const leadRoutes = require("./routes/leadRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// API Routes
app.use("/api/leads", leadRoutes);
app.use("/api/auth", authRoutes);

// Home / Health Check Route
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>LeadDesk Mini API</title>
      <style>
        body {
          margin: 0;
          font-family: Arial, sans-serif;
          background: linear-gradient(135deg, #2563eb, #7c3aed);
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          color: white;
        }

        .card {
          background: rgba(255,255,255,.12);
          backdrop-filter: blur(10px);
          padding: 40px;
          border-radius: 18px;
          width: 550px;
          max-width: 85%;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0,0,0,.3);
        }

        h1 {
          font-size: 38px;
        }

        .status {
          margin: 25px auto;
          padding: 10px 18px;
          background: #22c55e;
          width: max-content;
          border-radius: 30px;
          font-weight: bold;
        }

        footer {
          margin-top: 25px;
          font-size: 14px;
        }
      </style>
    </head>

    <body>
      <div class="card">
        <h1>🚀 LeadDesk Mini API</h1>
        <p>Backend Server is running successfully.</p>

        <div class="status">
          ✅ Server Status: ONLINE
        </div>

        <footer>
          Developed by <b>Sonu Kumari</b>
        </footer>
      </div>
    </body>
    </html>
  `);
});

// Connect MongoDB and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error.message);
    process.exit(1);
  }
}

startServer();
