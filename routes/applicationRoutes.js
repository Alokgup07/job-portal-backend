const express = require("express");
const router = express.Router();
const upload = require("../middleware/UploadMiddleware");

const authMiddleware = require("../middleware/authMiddleware");

const {
    applyForJob,
     getMyApplications,
     getJobApplications,
     updateApplicationStatus,
     withdrawApplication,
     getRecruiterDashboard
    } = require("../controllers/ApplicationController");


//Apply for job
router.post("/:jobId", authMiddleware, upload.single("resume"), applyForJob);
//Get my Application
router.get("/my", authMiddleware, getMyApplications);
// Get applications for a specific job (Recruiter)
router.get("/job/:jobId", authMiddleware, getJobApplications);
router.patch("/:applicationId/status", authMiddleware, updateApplicationStatus);
router.patch("/:applicationId/withdraw", authMiddleware, withdrawApplication);
router.get("/recruiter/dashboard", authMiddleware, getRecruiterDashboard);



module.exports = router;