const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        company:{
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true
        },

        salary: {
            type: Number,
            required: true
        },

        skills: {
            type: [String],
            required: true
        },

        jobType: {
            type: String,
            enum: ["Full-time", "Part-Time", "Internship", "Contract"],
            default: "Full-time"
        },

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// module.exports = mongoose.model("job", jobSchema);
module.exports = mongoose.models.Job || mongoose.model("Job", jobSchema);