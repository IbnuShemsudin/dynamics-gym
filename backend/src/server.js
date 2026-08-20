import dotenv from "dotenv";

dotenv.config();

import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════╗
║       DYNAMICS GYM MANAGEMENT        ║
║              SYSTEM                  ║
╠══════════════════════════════════════╣
║ API: http://localhost:${PORT}          ║
║ Status: ONLINE                       ║
╚══════════════════════════════════════╝
      `);
    });

    process.on("SIGTERM", () => {
      server.close(() => {
        console.log("Server closed");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("Server startup failed:");
    console.error(error.message);

    process.exit(1);
  }
};

startServer();