import mongoose from "mongoose";

const MONGO_URI = process.env.MONGODB_URI ?? "mongodb+srv://durgesh:aCNCsMlNZKJTY60w@cluster0.omlks.mongodb.net/dmly_dev";

// Connection options
const options = {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    minPoolSize: 2,
};

// Track connection state
let isConnected = false;

// Helper function to ensure connection is ready
export async function ConnectDatabase() {
    if (isConnected && mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    try {
      const res =   await mongoose.connect(MONGO_URI, options);
        isConnected = true;
        console.log(`✅ Mongoose connected to ${MONGO_URI}`);
        return mongoose.connection;
    } catch (error) {
        console.error("❌ Mongoose connection error:", error);
        isConnected = false;
        throw error;
    }
}

// Event listeners
mongoose.connection.on("connected", () => {
    isConnected = true;
    console.log(`✅ Mongoose connected to ${MONGO_URI}`);
});

mongoose.connection.on("error", (err) => {
    isConnected = false;
    console.error("❌ Mongoose connection error:", err);
});

mongoose.connection.on("disconnected", () => {
    isConnected = false;
    console.log("⚠️ Mongoose disconnected");
});

// Gracefully close the connection on app termination
process.on("SIGINT", async () => {
    await mongoose.connection.close();
    console.log("Mongoose connection closed due to app termination");
    process.exit(0);
});

// Export the MongoDB Db instance for better-auth adapter
// This accesses the underlying MongoDB driver's Db instance
export const getDb = () => {
    if (!mongoose.connection.db) {
        throw new Error("Database not connected. Call ConnectDatabase() first.");
    }
    return mongoose.connection.db;
};

// Also export the connection for other uses
export const client = mongoose.connection;