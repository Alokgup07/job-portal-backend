const dns = require("dns");

dns.setServers(["8.8.8.8"]);

require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const applicationRoutes = require("./routes/applicationRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 4000;
connectDB();

app.get("/", (req, res) => {
    res.send("Job portal Backend is Running...");
});

app.get("/api/auth/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "You are authorized!",
        user: req.user
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});