const express = require('express');
const NoticeController = require('../Controllers/Notice.Controller');
const authMiddleware = require('../Middlewares/Auth');
const isStaff = require('../Middlewares/StaffMiddleware');

const NoticeRouter = express.Router();

NoticeRouter.post('/create', authMiddleware, isStaff, NoticeController.createNotice);
NoticeRouter.get('/active', authMiddleware, NoticeController.getActiveNotices);
NoticeRouter.get('/all', authMiddleware, isStaff, NoticeController.getAllNoticesAdmin);
NoticeRouter.delete('/delete/:id', authMiddleware, isStaff, NoticeController.deleteNotice);

module.exports = NoticeRouter;
