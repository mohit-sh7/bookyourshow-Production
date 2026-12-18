import mongoose from "mongoose";

let activeRequests = 0;

const connectDB = async () => {
  activeRequests += 1;

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 1,
      serverSelectionTimeoutMS: 10000,
    });
    return mongoose.connection;
  } catch (error) {
    activeRequests = Math.max(0, activeRequests - 1);
    console.error(
      JSON.stringify({
        event: "db_connect_error",
        name: error?.name,
        message: error?.message,
      })
    );
    throw error;
  }
};

export const releaseDB = async () => {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests === 0 && mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

export default connectDB;
