const express = require("express");
const mainRouter = express.Router();
const userRouter = require("./User.Route");
const RoomRouter = require("./Room.Route");
const NoticeRouter = require("./Notice.Route");
const ComplaintRouter = require("./Complaint.Route");
const BookingRouter = require("./Booking.Route");
const PaymentRouter = require("./Payment.Route");
const NotificationRouter = require("./Notification.Route");

mainRouter.use("/user", userRouter);
mainRouter.use("/room", RoomRouter);
mainRouter.use("/notice", NoticeRouter);
mainRouter.use("/complaint", ComplaintRouter);
mainRouter.use("/booking", BookingRouter);
mainRouter.use("/payment", PaymentRouter);
mainRouter.use("/notification", NotificationRouter);

module.exports = mainRouter;