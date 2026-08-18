require("dotenv").config();

const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

app.use(cors());

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((err) => {
        console.log("MongoDB Error:", err);
    });


// Schema
const userSchema = new mongoose.Schema({
    uri: {
        type: String,
        required: true
    }
});


// Model
const Verson = mongoose.model("Verson", userSchema);


// =====================================
// GET /
// Normally app open hone par
// existing URI par redirect
// =====================================

app.get("/", async (req, res) => {

    try {

        const finddata = await Verson.findOne();

        if (!finddata) {
            return res.status(404).send("Database mein URI nahi hai.");
        }

        // Existing URI
        res.redirect(finddata.uri);

    } catch (error) {

        console.error(error);

        res.status(500).send("Server Error");

    }

});


// =====================================
// POST /
// URI diya → CREATE ya UPDATE
// =====================================

app.post("/", async (req, res) => {

    try {

        const { uri } = req.body;


        // Agar URI pass nahi kiya
        if (!uri) {

            const finddata = await Verson.findOne();

            if (!finddata) {
                return res.status(404).send(
                    "Database mein URI nahi hai."
                );
            }

            // Purane URI par redirect
            return res.redirect(finddata.uri);
        }


        // Existing data check
        let finddata = await Verson.findOne();


        if (finddata) {

            // ==========================
            // DATA EXIST → UPDATE
            // ==========================

            finddata.uri = uri;

            await finddata.save();

            console.log("URI Updated");

        } else {

            // ==========================
            // DATA NAHI → CREATE
            // ==========================

            finddata = await Verson.create({
                uri: uri
            });

            console.log("URI Created");

        }


        // New URI par redirect
        res.redirect(finddata.uri);


    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "URL operation failed"
        });

    }

});


// =====================================
// Version Control Page
// =====================================

app.get("/versoncontrol", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "public",
            "versoncontrollink.html"
        )
    );

});


// =====================================
// Server
// =====================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});
