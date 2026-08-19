require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const app = express();

// ================================
// Middleware
// ================================

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Public folder
app.use(express.static(path.join(__dirname, "public")));

// ================================
// MongoDB
// ================================

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("ERROR: MONGO_URI environment variable is missing.");
} else {
    mongoose
        .connect(MONGO_URI)
        .then(() => {
            console.log("MongoDB Connected Successfully");
        })
        .catch((error) => {
            console.error("MongoDB Connection Error:", error);
        });
}

// ================================
// Schema
// ================================

const userSchema = new mongoose.Schema(
    {
        uri: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Collection/model
const Version = mongoose.model("Version", userSchema);

// ================================
// Health Check
// ================================

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "Server is running"
    });
});

// ================================
// GET /
//
// Existing URI ko redirect karega
// ================================

app.get("/", async (req, res) => {
    try {
        const data = await Version.findOne();

        if (!data) {
            return res.status(404).send("Database mein URI nahi hai.");
        }

        return res.redirect(data.uri);

    } catch (error) {
        console.error("GET / Error:", error);

        return res.status(500).send("Server Error");
    }
});

// ================================
// POST /
//
// URI milega -> Create/Update
// ================================

app.post("/", async (req, res) => {
    try {
        const { uri } = req.body;

        // URI nahi mila
        if (!uri) {
            const data = await Version.findOne();

            if (!data) {
                return res.status(404).send(
                    "Database mein URI nahi hai."
                );
            }

            return res.redirect(data.uri);
        }

        // Existing record check
        let data = await Version.findOne();

        if (data) {
            // Existing URI update
            data.uri = uri;

            await data.save();

            console.log("URI Updated Successfully");
        } else {
            // New URI create
            data = await Version.create({
                uri: uri
            });

            console.log("URI Created Successfully");
        }

        // New URI par redirect
        return res.redirect(data.uri);

    } catch (error) {
        console.error("POST / Error:", error);

        return res.status(500).json({
            success: false,
            message: "URL operation failed"
        });
    }
});

// ================================
// Version Control Page
// ================================

app.get("/versoncontrol", (req, res) => {
    res.sendFile(
        path.join(
            __dirname,
            "public",
            "versoncontrollink.html"
        )
    );
});

// ================================
// 404 Handler
// ================================

app.use((req, res) => {
    res.status(404).send("Page not found");
});

// ================================
// Server
// ================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
