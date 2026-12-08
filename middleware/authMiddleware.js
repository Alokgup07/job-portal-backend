const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        //Step 1: Get token from request header
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).json({
                message: "Access denied. No token provided."
            });
        }
        //step 2: Extract token
        const token = authHeader.split(" ")[1];

        //step 3: Verify token 
        console.log("JWT secret loaded:", Boolean(process.env.JWT_SECRET));
        console.log("Token received:", Boolean(token));

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("Token verify successfully");///

        //step 4: Store user information
        req.user = decoded;

        //step 5: Allow request to contine 
        next();
    } catch (error) {
        console.error("JWT verification error:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

module.exports = authMiddleware;