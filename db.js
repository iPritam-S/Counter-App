import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const URI = process.env.MONGO_URI;

export const connectDB = async () => {
    try {
        await mongoose.connect(URI);
        console.log("Mongodb Connected");
    } catch (err) {
        console.log(`ERROR: Mongo not connected!`);
        process.exit(1)//stop server
    }
};

