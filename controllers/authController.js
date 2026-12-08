const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
    try {
        const {name, email, password, role } = req.body;

        //Check required fields
        if(!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email, and password"
            });
        }
        //Check if user already exists,
        const existingUser = await User.findOne({email});

        if(existingUser) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }
        //Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        //Create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || "jobseeker"
        });

        //send response 
        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    
    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};



const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        //step 1: Check required fields 
        if(!email || !password) {
            return res.status(400).json({
                message: "Please provide email or password"
            });
        }

        //step 2: Find user in database
        const user = await User.findOne({ email });

        if(!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        //step 3: Compare Password 
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        ) ;

        if(!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        //step 4: Generate JWT token

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {expiresIn: "1d"}
        );

        //step 5: send response

        return res.status(200).json({
            message: "Login successfull",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {registerUser, loginUser};