const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/";
const MONGODB_DB = process.env.MONGODB_DB || "Talentlens";

let connectionPromise;

async function connectWithUri(uri) {
  return mongoose.connect(uri, {
    dbName: MONGODB_DB
  });
}

function ipv4FallbackUri(uri) {
  if (!uri.includes("localhost")) {
    return null;
  }

  return uri.replace("localhost", "127.0.0.1");
}

function connectToDatabase() {
  if (!connectionPromise) {
    connectionPromise = connectWithUri(MONGODB_URI).catch((error) => {
      const fallbackUri = ipv4FallbackUri(MONGODB_URI);

      if (!fallbackUri) {
        throw error;
      }

      console.warn(`Primary MongoDB connection failed for ${MONGODB_URI}. Retrying with ${fallbackUri}.`);
      return connectWithUri(fallbackUri);
    });
  }

  return connectionPromise;
}

module.exports = { connectToDatabase };
