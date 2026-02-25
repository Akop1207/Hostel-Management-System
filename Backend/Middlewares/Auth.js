const jwt = require('jsonwebtoken');
const User = require('../Models/User.Model');

const AuthMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // ✅ ensure decoded.userId exists
        if (!decoded.userId) {
            return res.status(401).json({ message: 'Invalid token payload' });
        }

        const user = await User.findById(decoded.userId).select('-password');

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        req.user = user;
        req.userId = user._id; // keep your structure

        console.log('Authenticated user:', user);

        next();

    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
};

module.exports = AuthMiddleware;