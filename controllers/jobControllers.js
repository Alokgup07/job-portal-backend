const Job = require("../models/Job");

//Create a new job
const createJob = async (req, res) => {
    try {
        //Only recruiters can post jobs
        if(req.user.role !== "recruiter") {
            return res.status(403).json({
                message: "Only recruiters can post jobs"
            });
        }
        
        const {
            title,
            company,
            description,
            location,
            salary,
            skills,
            jobType
        } = req.body;

        //Check required fields

        if(
            !title || 
            !company ||
            !description ||
            !location ||
            salary === undefined ||
            !skills ||
            skills.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all required job details"
            });
        }

        //Create job 
        const job = await Job.create({
            title,
            company,
            description,
            location,
            salary,
            skills,
            jobType,
            recruiter: req.user.userId
        });

        return res.status(201).json({
            message: "job create successfully",
            job
        });
    
    } catch (error) {
        console.error("Create job error:", error.message);

        return res.status(500).json({
            message: "Server error while creating job"
        });
    } 
};


//Get all jobs                          //with search and location filter
const getAllJobs = async (req, res) => {
    try {
        // get query parameters
        const { search,
                location,
                jobType,
                minSalary,
                maxSalary,
                skills,
                page = 1,
                limit = 10
            } = req.query;

        let filter = {};

        // Pagination calculation
const pageNumber = Number(page);
const limitNumber = Number(limit);

const skip = (pageNumber - 1) * limitNumber;


        // search functionality
        if (search) {
            filter.$or = [
                    {title: {$regex: search, $options: "i"}},
                    {company: {$regex: search, $options: "i"}},
                    {location: {$regex: search, $options: "i"}},
                    {skills: {$regex: search, $options: "i"}}
                ];
            };

            // Location filter
            if (location) {
                filter.location = {
                    $regex: location,
                    $options: "i"
                };
            }

            //job type filter
            if (jobType) {
                filter.jobType = jobType;
            }
            // salary filter 
            if (minSalary || maxSalary) {
                filter.salary = {};

                if (minSalary) {
                    filter.salary.$gte = Number(minSalary);
                }

                if(maxSalary) {
                    filter.salary.$lte = Number(maxSalary);
                }
            }

            // skills filter
            if(skills) {
                filter.skills = {
                    $in: skills.split(",").map(skill => skill.trim())
                };
            }

            // Fetch jobs from Mongodb

        const jobs = await Job.find(filter)
        .sort({ createdAt: -1})
        .skip(skip)
        .limit(limitNumber);


        // Count total matching jobs
const totalJobs = await Job.countDocuments(filter);

// Calculate total pages
const totalPages = Math.ceil(totalJobs / limitNumber);

return res.status(200).json({
    message: "Jobs fetched successfully",
    count: jobs.length,
    totalJobs,
    currentPage: pageNumber,
    totalPages,
    limit: limitNumber,
    jobs
});
        // res.status(200).json({
        //     message: "Jobs fetched successfully",
        //     count: jobs.length,
        //     jobs
        // });
    } catch (error) {
        console.error("Get all jobs error:", error.message);

        res.status(500).json({
            message: "Server error while fetching jobs"
        });
    }
}   

// Get a single job by ID
const getJobById = async (req, res) => {
    try{
        const {id} = req.params;

        //Find job by ID
        const job = await Job.findById(id);

        //check if job exists
        if(!job) {
            return res.status(404).json({
                message: "job not found"
            });
        }

        return res.status(200).json({
            message: "Job fetched successfully",
            job
        });

    } catch (error) {
        //Invalid MongoDB ID
        if(error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        console.error("Get job error:", error.message);

        return res.status(500).json({
            message: "Server error While fetching job"
        });
    }
}

//Update a job
const updateJob = async (req, res) => {
    try{
        const {id} = req.params;

        //find the job
        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        //only recruiter who created this job can update it
        if(job.recruiter.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not allowed to update this job"
            });
        }

        const allowedFields = [
            "title",
            "company",
            "description",
            "location",
            "salary",
            "skills",
            "jobTypes"
        ];

        //Update only allowed fileds
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                job[field] = req.body[field];
            }
        });

        const updateJob = await job.save();

        return res.status(200).json({
            message: "Job updated successfully",
            job: updateJob
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        console.error("Update job error:", error.message);

        return res.status(500).json({
            message: "Server error while updating job"
        });
    }
}

const deleteJob = async (req, res) => {
    try{
        const { id } = req.params;

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        //only the recruiter who created the job can delete it
        if (job.recruiter.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not allowed to delete this job"
            });
        }

        await Job.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Job delete successfully"
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid job ID"
            });
        }

        console.error("Delete job error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting job"
        });
    }
};


module.exports = { createJob, getAllJobs, getJobById, updateJob, deleteJob };