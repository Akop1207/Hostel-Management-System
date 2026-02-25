const express = require("express");
const router = express.Router();

const {
    getMyPayments,
    getAllPayments,
    createOnlinePayment,
    verifyOnlinePayment,
    selectCodPayment,
    confirmCashPayment,
    getPaymentStats,
    submitDelayReason,
    grantExtension
} = require("../Controllers/Payment.Controller");

const authMiddleware = require("../Middlewares/Auth");
const isStaff = require("../Middlewares/StaffMiddleware");

// Student routes
router.get("/my", authMiddleware, getMyPayments);
router.post("/create-order", authMiddleware, createOnlinePayment);
router.post("/verify", authMiddleware, verifyOnlinePayment);
router.post("/select-cod", authMiddleware, selectCodPayment);
router.post("/delay-reason", authMiddleware, submitDelayReason);

// Staff routes
router.get("/all", authMiddleware, isStaff, getAllPayments);
router.put("/confirm/:id", authMiddleware, isStaff, confirmCashPayment);
router.get("/stats", authMiddleware, isStaff, getPaymentStats);
router.post("/grant-extension", authMiddleware, isStaff, grantExtension);

module.exports = router;
