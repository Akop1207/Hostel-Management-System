const Complaint = require('../Models/Complaint.Model');
const { getIo } = require('../Utils/Socket');

const createComplaint = async (req, res) => {
    try {
        const { subject, description, category } = req.body;
        const userId = req.userId;

        const complaint = await Complaint.create({
            userId,
            subject,
            description,
            category
        });

        const io = getIo();
        io.emit('complaint_update');

        res.status(201).json({ message: 'Complaint submitted successfully', complaint });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getUserComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.status(200).json({ complaints });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getAllComplaintsAdmin = async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({ createdAt: -1 }).populate('userId', 'name email');
        res.status(200).json({ complaints });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateComplaintStatus = async (req, res) => {
    try {
        const { status, response } = req.body;
        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { status, response, resolvedBy: req.userId },
            { new: true }
        );

        const io = getIo();
        io.emit('complaint_update');

        res.status(200).json({ message: 'Complaint updated', complaint });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createComplaint,
    getUserComplaints,
    getAllComplaintsAdmin,
    updateComplaintStatus
};
