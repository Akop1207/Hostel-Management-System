const User = require('../Models/User.Model');

const isStaff = async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || (user.role !== 'admin' && user.role !== 'warden')) {
            return res.status(403).json({ message: 'Access denied. Staff only.' });
        }

        next();
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = isStaff;
