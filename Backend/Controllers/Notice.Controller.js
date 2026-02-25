const Notice = require('../Models/Notice.Model');
const { getIo } = require('../Utils/Socket');

const createNotice = async (req, res) => {
    try {
        const { title, content, isLifetime, startTime, endTime, priority } = req.body;
        const userId = req.userId;

        const notice = await Notice.create({
            title,
            content,
            isLifetime,
            startTime: isLifetime ? null : startTime,
            endTime: isLifetime ? null : endTime,
            priority,
            createdBy: userId
        });

        const io = getIo();
        io.emit('notice_update');

        res.status(201).json({ message: 'Notice created successfully', notice });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getActiveNotices = async (req, res) => {
    try {
        const now = new Date();
        const notices = await Notice.find({
            $or: [
                { isLifetime: true },
                {
                    $and: [
                        { isLifetime: false },
                        { startTime: { $lte: now } },
                        { endTime: { $gte: now } }
                    ]
                }
            ]
        }).sort({ createdAt: -1 }).populate('createdBy', 'name role');

        res.status(200).json({ notices });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getAllNoticesAdmin = async (req, res) => {
    try {
        const notices = await Notice.find().sort({ createdAt: -1 }).populate('createdBy', 'name role');
        res.status(200).json({ notices });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteNotice = async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);

        const io = getIo();
        io.emit('notice_update');

        res.status(200).json({ message: 'Notice deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    createNotice,
    getActiveNotices,
    getAllNoticesAdmin,
    deleteNotice
};
