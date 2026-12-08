const express = require("express");
const router = express.Router();

const { 
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob
 } = require("../controllers/jobControllers");
const authMiddleware = require("../middleware/authMiddleware");

// Create a new job (authentication required)
router.post("/", authMiddleware, createJob);

//Get All jobs
router.get("/", getAllJobs);
router.get("/:id", getJobById);
router.patch("/:id", authMiddleware, updateJob);
router.delete("/:id", authMiddleware, deleteJob);


module.exports = router;    