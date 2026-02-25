const Notification = require('../Models/Notification.Model');
const { getIo } = require('../Utils/Socket');

// Get my notifications
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ recipient: req.userId })
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            recipient: req.userId,
            isRead: false
        });

        res.status(200).json({ notifications, unreadCount });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) return res.status(404).json({ message: 'Not found' });
        if (notification.recipient.toString() !== req.userId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        notification.isRead = true;
        await notification.save();

        res.status(200).json({ message: 'Marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark all as read
const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.userId, isRead: false },
            { isRead: true }
        );
        res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

// Staff: Send notification to a student
const sendNotification = async (req, res) => {
    try {
        const { recipientId, title, message, type } = req.body;

        const notification = await Notification.create({
            recipient: recipientId,
            title,
            message,
            type: type || 'general'
        });

        const io = getIo();
        io.emit('notification_update', { userId: recipientId });

        res.status(201).json({ message: 'Notification sent', notification });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    sendNotification
};
