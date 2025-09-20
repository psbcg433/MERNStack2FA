import 'dotenv/config'; // auto-calls dotenv.config()
import dbConnect from "./config/dbConnect.js";
import app from "./app.js";

const PORT = process.env.PORT;

async function startServer() {
    await dbConnect(process.env.DB_URL);

    await app.listen(PORT, (err) => {
        err
            ? console.error("❌ Error starting the server:", err)
            : console.log(`🚀 Server is listening on PORT: ${PORT}`);
    });
}

startServer();
