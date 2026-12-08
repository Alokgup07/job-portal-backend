const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
       
    },

    password: {
        type: String,
        required: true
    },

    resetPasswordToken: {
        type: String,
        default: null
    },

    resetPasswordExpires: {
        type: Date,
        default: null

    },

    role: {
        type: String,
        enum: ["jobseeker", "recruiter"],
        default: "jobseeker"
    }
},
{timestamps: true}
);

module.exports = mongoose.model("User", userSchema);