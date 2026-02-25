const express = require("express");
const router = express.Router();

const {
    requestBooking,
    createBooking,
    approveBooking,
    rejectBooking,
    getAllBookings,
    getMyBooking,
    updateBookingStatus,
    getAvailableStudents
} = require("../Controllers/Booking.Controller");

const authMiddleware = require("../Middlewares/Auth");
const isStaff = require("../Middlewares/StaffMiddleware");

// Student routes
router.post("/request", authMiddleware, requestBooking);
router.get("/my", authMiddleware, getMyBooking);

// Staff routes
router.post("/create", authMiddleware, isStaff, createBooking);
router.post("/approve/:id", authMiddleware, isStaff, approveBooking);
router.post("/reject/:id", authMiddleware, isStaff, rejectBooking);
router.get("/all", authMiddleware, isStaff, getAllBookings);
router.put("/status/:id", authMiddleware, isStaff, updateBookingStatus);
router.get("/available-students", authMiddleware, isStaff, getAvailableStudents);

module.exports = router;
