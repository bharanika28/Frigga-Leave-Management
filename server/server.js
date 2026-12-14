
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

const Leave = require("./models/Leave");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((err) => console.log("MongoDB Connection Error:", err.message));

// Test API
app.get("/", (req, res) => {
    res.json({ message: "Employee Leave Management API is running!" });
});

// Apply for leave
app.post("/api/leaves", async (req, res) => {
    try {
        const { employeeName, leaveType, fromDate, toDate, reason } = req.body;

        if (!employeeName || !leaveType || !fromDate || !toDate || !reason) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (new Date(toDate) < new Date(fromDate)) {
            return res.status(400).json({ message: "End date cannot be before start date" });
        }

        const leave = new Leave(req.body);
        await leave.save();

        res.status(201).json({
            message: "Leave application submitted successfully",
            leave
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all leave applications
app.get("/api/leaves", async (req, res) => {
    try {
        const leaves = await Leave.find().sort({ createdAt: -1 });
        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Approve or reject leave
app.patch("/api/leaves/:id", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({ message: "Invalid leave status" });
        }

        const leave = await Leave.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!leave) {
            return res.status(404).json({ message: "Leave application not found" });
        }

        res.json({ message: "Leave status updated", leave });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
