const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const transporter = require("../config/email");
const User = require("../models/User");
const cloudinary = require("../config/Cloudinary");

// Apply for a job
const applyForJob = async (req, res) => {
    try{
        const { jobId } = req.params;
        console.log("ApplyForJob controller reached");

        //Check whether the job exists
        const job = await Job.findById(jobId).populate("recruiter", "name email");
        console.log("Job ID from URL:", jobId);
        console.log("Job found:", job);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        //only job seekers can apply
        if(req.user.role !== "jobseeker") {
            return res.status(403).json({
                message: "only job seekers can apply"
            });
        }

        //Check for an existing application
        console.log("Job ID:", jobId);
        console.log("Applicant ID:", req.user.userId);

const existingApplication = await Application.findOne({
            job: jobId,
            applicant: req.user.userId
        });
        //  
        console.log("Existing Application:", existingApplication);

        if (existingApplication) {
            return res.status(409).json({
              message: "You had already applied for this job"  
            });
        }

        // Check whether resume is uploaded
if (!req.file) {
    return res.status(400).json({
        message: "Please upload your resume (PDF)"
    });
}

// Upload resume to Cloudinary
const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
        {
            folder: "job-portal/resumes",
            resource_type: "raw",
            public_id: `resume-${req.user.userId}-${Date.now()}.pdf`
        },
        (error, result) => {
            if (error) {
                return reject(error);
            }
            resolve(result);
        }
    );

    stream.end(req.file.buffer);
});
        //create the application
const application = await Application.create({
    job: jobId,
    applicant: req.user.userId,
    resume: uploadResult.secure_url
});

// Send email notification to recruiter
try {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: job.recruiter.email,
        subject: "New Job Application Received",
        html: `
                <h2>New Application Received</h2>
                <p>Hello ${job.recruiter.name},</p>
                <p>Someone has applied for your job:</p>
                <h3>${job.title}</h3>
                <p>Company: ${job.company}</p>

                <p>
                <a href="${application.resume}" target="_blank">
                    View Applicant Resume
                </a>
            </p>

            <p>Please login to your Job Portal dashboard to review the application.</p>
        `
    });

    console.log("Recruiter notification email sent successfully");

} catch (emailError) {
    console.error("Recruiter notification email failed:", emailError.message);
}

        return res.status(201).json({
            message: "Job application submitted successfully",
            application
        });
    } catch (error) {
      
       console.log("Application creation error:", error);
       console.log("Duplicate key details:", error.keyValue);

        if(error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid job Id"
            });
        }

        //MongoDB dublicate-key protection
        if(error.code === 11000) {
            return res.status(409).json({
                message: "you have already applied for this job"
            });
        }

        console.error("Apply for job error:", error.message);

        return res.status(500).json({
            message: "Server error while applying for job"
        });
    }   
};




const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.user.userId
        }).populate("job", "title company location salary");

        return res.status(200).json({
            count: applications.length,
            applications
        });
    } catch (error) {
        console.error("Get applications error:", error.message);

        return res.status(500).json({
            message: "Server error while fetching applications"
        });
    }
};




const getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

        // Only recruiters can view applicants
        if (req.user.role !== "recruiter") {
            return res.status(403).json({
                message: "Only recruiters can view job applications"
            });
        }

        // Check whether the job exists
        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        // Only the job owner can view applications
        if (job.recruiter.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to view these applications"
            });
        }

        // Get applications for this job
        const applications = await Application.find({
            job: jobId
        })
        .populate("applicant", "name email")
        .select("job applicant status resume createdAt");

        return res.status(200).json({
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get job applications error:", error.message);

        return res.status(500).json({
            message: "Server error while fetching job applications"
        });
    }
};



const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
        return res.status(400).json({
        message: "Invalid application ID",
        });
    }

    const { status } = req.body;

    const allowedStatus = [
        "Pending",
        "Reviewed",
        "Shortlisted",
        "Rejected",
    ];

    if(!allowedStatus.includes(status)) {
        return res.status(400).json({
            message: "Invalid application status",
        });
    }

const application = await Application.findById(applicationId);

    if (!application) {
    return res.status(404).json({
        message: "Application not found",
    });
    }

    // Check recruiter ownership
const job = await Job.findById(application.job);

if (!job) {
  return res.status(404).json({
    message: "Job not found",
  });
}

if (job.recruiter.toString() !== req.user.userId) {
  return res.status(403).json({
    message: "You are not authorized to update this application",
  });
}


// Update application status
application.status = status;

await application.save();

return res.status(200).json({
  message: "Application status updated successfully",
  application,
});

    // Next step will be added here
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


// Withdraw Application
const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Validate application ID
    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    // Find application
    const application = await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // Only the applicant can withdraw
    if (application.applicant.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You are not authorized to withdraw this application",
      });
    }

    // Update status
    application.status = "Withdrawn";
    await application.save();

    return res.status(200).json({
      message: "Application withdrawn successfully",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};


// Recruiter Dashboard Statistics
const getRecruiterDashboard = async (req, res) => {
  try {
    const recruiterId = req.user.userId;

    // Get recruiter jobs
    const jobs = await Job.find({
      recruiter: recruiterId,
    });

    const jobIds = jobs.map((job) => job._id);

    // Count applications for recruiter jobs
    const totalApplications = await Application.countDocuments({
      job: { $in: jobIds },
    });

    const pendingApplications = await Application.countDocuments({
      job: { $in: jobIds },
      status: "Pending",
    });

    const shortlistedApplications = await Application.countDocuments({
      job: { $in: jobIds },
      status: "Shortlisted",
    });

    const rejectedApplications = await Application.countDocuments({
      job: { $in: jobIds },
      status: "Rejected",
    });

    return res.status(200).json({
      totalJobs: jobs.length,
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      rejectedApplications,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {applyForJob, getMyApplications, getJobApplications, updateApplicationStatus, withdrawApplication, getRecruiterDashboard};