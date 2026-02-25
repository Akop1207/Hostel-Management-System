const express = require('express');
const multer = require('multer');

const upload = multer({ dest: 'uploads/' });

const RoomController = require('../Controllers/Room.Controller');
const authMiddleware = require("../Middlewares/Auth");
const isStaff = require("../Middlewares/StaffMiddleware");
const isAdmin = require("../Middlewares/AdminMiddleware");

const RoomRouter = express.Router();

RoomRouter.post(
    '/create',
    authMiddleware,
    isStaff,
    upload.array('images', 5),
    RoomController.CreateRoom
);
RoomRouter.get('/getRoom', RoomController.getRooms);
RoomRouter.get('/getRoom/:id', RoomController.getRoomById);
RoomRouter.put(
    '/update/:id',
    authMiddleware,
    isStaff,
    upload.array('images', 5),
    RoomController.updateRoom
);
RoomRouter.delete(
    '/delete/:id',
    authMiddleware,
    isStaff,
    RoomController.deleteRoom
);

module.exports = RoomRouter;