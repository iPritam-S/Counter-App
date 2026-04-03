import express from "express"
import { connectDB } from "./db.js"
import { Counter } from "./models/counter.js";

import path from "path"

import { fileURLToPath } from "url";

const app = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


//serve static frontend
app.use(express.static(path.join(__dirname, "public")))



app.get("/", (req, res) => {
    res.send("Server is live");
});


app.get("/count", async(req, res) => {
    try {
        const result = await Counter.findByIdAndUpdate(
            "views",
            { $inc: { count: 1 } },
            { returnDocument: "after", upsert: true }   //update + insert //new: true -> returnDocument: after
        );

        return res.status(200).json({
            count: result.count
        });
    } catch(err) {
        return res.status(500).json({
            message: `Some error in the server`
        })
    }
})


const startServer = async () => {
    await connectDB();

    app.listen(3000, () => {
        console.log("Server Started")
    });
};

startServer();

// app.listen(3000, () => {
//     console.log("Running on port 3000");
// });