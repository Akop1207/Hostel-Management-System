const express = require("express");
const router = express.Router();

const {
    getMyNotifications,
    markAsRead,
    markAllAsRead,
    sendNotification
} = require("../Controllers/Notification.Controller");

const authMiddleware = require("../Middlewares/Auth");
const isStaff = require("../Middlewares/StaffMiddleware");

router.get("/my", authMiddleware, getMyNotifications);
router.put("/read/:id", authMiddleware, markAsRead);
router.put("/read-all", authMiddleware, markAllAsRead);
router.post("/send", authMiddleware, isStaff, sendNotification);

module.exports = router;
