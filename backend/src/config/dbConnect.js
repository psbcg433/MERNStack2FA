import mongoose from "mongoose";

const dbConnect = async (dbURL) => {
  try {
    const conn = await mongoose.connect(dbURL);

    console.log(
      `✅ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`
    );
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

export default dbConnect;
