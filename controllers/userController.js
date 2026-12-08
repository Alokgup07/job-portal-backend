const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const transporter = require("../config/email");

const updateProfile = async (req, res) => {
    try {
        // Step 1: Get user ID from JWT
        const userId = req.user.userId;

        // Step 2: Get data from request body
        const { name, email } = req.body;

        // Step 3: Check whether data is provided
        if (!name && !email) {
            return res.status(400).json({
                message: "Please provide name or email to update"
            });
        }

        // Step 4: Check if email is already used
        if (email) {
            const existingUser = await User.findOne({
                email: email.trim().toLowerCase(),
                _id: { $ne: userId }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Email is already registered"
                });
            }
        }

        // Step 5: Prepare update data
        const updateData = {};

        if (name) {
            updateData.name = name.trim();
        }

        if (email) {
            updateData.email = email.trim().toLowerCase();
        }

        // Step 6: Update user profile
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Step 7: Send response
        return res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update profile error:", error.message);

        return res.status(500).json({
            message: "Server error while updating profile"
        });
    }
};



const changePassword = async (req, res) => {
    try {
        // Step 1: Get user ID from JWT
        const userId = req.user.userId;

        // Step 2: Get passwords from request body
        const { currentPassword, newPassword } = req.body;

        // Step 3: Check required fields
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Please provide current and new password"
            });
        }

        // Step 4: Validate new password
        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters"
            });
        }

        // Step 5: Find user
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Step 6: Verify current password
        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        // Step 7: Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Step 8: Update password
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        return res.status(500).json({
            message: "Server error while changing password"
        });
    }
};


const forgotPassword = async (req, res) => {
    try {
        // Step 1: Get email from request body
        const { email } = req.body;

        // Step 2: Validate email
        if (!email) {
            return res.status(400).json({
                message: "Please provide your email"
            });
        }

        // Step 3: Find user
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Step 4: Generate secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Step 5: Hash the token
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Step 6: Store hashed token in database
        user.resetPasswordToken = hashedToken;

        // Token expires after 15 minutes
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: "Job Portal - Password Reset",
                html: `
                    <h2>Password Reset Request</h2>
                    <p>You requested to reset your password.</p>
                    <p>Click the link below to reset your password:</p>
                    <a href="${resetUrl}">Reset Password</a>
                    <p>This link will expire in 15 minutes.</p>
                    <p>If you did not request this, please ignore this email.</p>
                `
            });

        // Step 7: Return token for Postman testing
        return res.status(200).json({
            message: "Password reset email sent successfully"
});


    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(500).json({
            message: "Server error while generating reset token"
        });
    }
};



const resetPassword = async (req, res) => {
    try {
        // Step 1: Get token and new password
        const { token, newPassword } = req.body;

        // Step 2: Validate required fields
        if (!token || !newPassword) {
            return res.status(400).json({
                message: "Please provide token and new password"
            });
        }

        // Step 3: Validate new password
        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Step 4: Hash the received token
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Step 5: Find user with valid, non-expired token
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        // Step 6: Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Step 7: Update password and clear reset token
        user.password = hashedPassword;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            message: "Server error while resetting password"
        });
    }
};




module.exports = { updateProfile, changePassword, forgotPassword, resetPassword };
