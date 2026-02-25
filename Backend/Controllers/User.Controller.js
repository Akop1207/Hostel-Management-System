const User = require('../Models/User.Model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { uploadImage } = require('../Utils/Upload');
const { getIo } = require('../Utils/Socket');


const signup = async (req, res) => {
    try {
        const { name, email, password, role, phoneNo } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            phoneNo
        });

        const io = getIo();
        io.emit('user_update');

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                phoneNo: newUser.phoneNo
            }
        });


    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


const profile = async (req, res) => {
    try {

        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        console.log(userId);

        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            message: 'User profile retrieved successfully',
            user
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


const updateProfile = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ message: "User not authenticated" });
        }

        const { phoneNo, address, guardian, emergencyContact } = req.body;

        const updateData = {};
        if (phoneNo) updateData.phoneNo = phoneNo;
        if (emergencyContact) updateData.emergencyContact = emergencyContact;

        // Parse address/guardian if they come as strings
        if (address) {
            updateData.address = typeof address === 'string' ? JSON.parse(address) : address;
        }
        if (guardian) {
            updateData.guardian = typeof guardian === 'string' ? JSON.parse(guardian) : guardian;
        }

        if (req.file) {
            const imageUrl = await uploadImage(req.file.path);
            updateData.image = imageUrl;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { returnDocument: "after", runValidators: true }
        ).select("-password");

        const io = getIo();
        io.emit('user_update');

        res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json({ users });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const toggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.isActive = !user.isActive;
        await user.save();

        const io = getIo();
        io.emit('user_update');

        res.status(200).json({ message: `User status changed to ${user.isActive ? 'Active' : 'Inactive'}`, user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);

        const io = getIo();
        io.emit('user_update');

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    signup,
    login,
    profile,
    updateProfile,
    getAllUsers,
    toggleUserStatus,
    deleteUser
};