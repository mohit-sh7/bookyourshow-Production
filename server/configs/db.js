import mongoose from "mongoose";

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    mongoose.connection.on("connected", () => {
      console.log("Database connected");
    });

    connectionPromise = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      connectionPromise = null;
      console.error(
        JSON.stringify({
          event: "db_connect_error",
          name: error?.name,
          message: error?.message,
        })
      );
      throw error;
    });
  }

  return connectionPromise;
};

export default connectDB;