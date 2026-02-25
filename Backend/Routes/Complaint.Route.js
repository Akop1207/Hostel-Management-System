const express = require('express');
const ComplaintController = require('../Controllers/Complaint.Controller');
const authMiddleware = require('../Middlewares/Auth');
const isStaff = require('../Middlewares/StaffMiddleware');

const ComplaintRouter = express.Router();

ComplaintRouter.post('/create', authMiddleware, ComplaintController.createComplaint);
ComplaintRouter.get('/my', authMiddleware, ComplaintController.getUserComplaints);
ComplaintRouter.get('/all', authMiddleware, isStaff, ComplaintController.getAllComplaintsAdmin);
ComplaintRouter.put('/update/:id', authMiddleware, isStaff, ComplaintController.updateComplaintStatus);

module.exports = ComplaintRouter;
