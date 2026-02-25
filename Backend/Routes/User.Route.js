const express = require("express");
const userRouter = express.Router();

const multer = require("multer");
const upload = multer({ dest: "uploads/" });

const { signup, login, profile, updateProfile, getAllUsers, toggleUserStatus, deleteUser } = require("../Controllers/User.Controller");
const authMiddleware = require("../Middlewares/Auth");
const isStaff = require("../Middlewares/StaffMiddleware");


userRouter.post("/signup", signup);
userRouter.post("/login", login);
userRouter.get("/profile", authMiddleware, profile);
userRouter.get("/users", authMiddleware, isStaff, getAllUsers);
userRouter.patch("/toggle-status/:id", authMiddleware, isStaff, toggleUserStatus);
userRouter.delete("/delete/:id", authMiddleware, isStaff, deleteUser);
userRouter.put(
    "/update-profile",
    authMiddleware,
    upload.single("image"),
    updateProfile
);

module.exports = userRouter;