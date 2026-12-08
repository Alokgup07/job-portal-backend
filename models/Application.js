
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        applicant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
         resume: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["Pending", "Reviewed", "Shortlisted", "Rejected", "Withdrawn"],
            default: "Pending"
        }

       
    },
    {
        timestamps: true
    }
);

// Prevent duplicate applications
applicationSchema.index(
    { job: 1, applicant: 1 },
    { unique: true }
);

module.exports =
    mongoose.models.Application ||
    mongoose.model("Application", applicationSchema);
