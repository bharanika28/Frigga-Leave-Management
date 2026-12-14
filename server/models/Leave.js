
const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
    employeeName: {
        type: String,
        required: true,
        trim: true
    },

    leaveType: {
        type: String,
        required: true,
        enum: ["Casual", "Sick", "Earned"]
    },

    fromDate: {
        type: Date,
        required: true
    },

    toDate: {
        type: Date,
        required: true
    },

    reason: {
        type: String,
        required: true,
        trim: true
    },

    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("Leave", leaveSchema);
