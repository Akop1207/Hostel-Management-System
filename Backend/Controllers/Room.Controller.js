const Room = require('../Models/Room.Model');
const { uploadImage } = require('../Utils/Upload');
const User = require('../Models/User.Model');
const cloudinary = require('cloudinary').v2;
const { getIo } = require('../Utils/Socket');

const CreateRoom = async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        if (!user || (user.role !== 'admin' && user.role !== 'warden')) {
            return res.status(403).json({ message: 'Access denied. Staff only.' });
        }
        const { roomNo, description, roomType, capacity, occupiedBeds, rent, status, acType, } = req.body;
        if (!roomNo || !description || !roomType || !capacity || !rent || !acType) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const existingRoom = await Room.findOne({ roomNo });
        if (existingRoom) {
            return res.status(400).json({ message: 'Room number already exists' });
        }
        const imageUrls = [];
        if (req.files && req.files.length > 0) {
            for (const file of req.files) {
                const imageUrl = await uploadImage(file.path);
                imageUrls.push(imageUrl);
            }
        } else {
            return res.status(400).json({ message: 'At least one image is required' });
        }

        const newRoom = new Room({
            roomNo,
            description,
            roomType,
            capacity,
            occupiedBeds,
            Image: imageUrls,
            rent,
            acType,
            status,
            adminId: req.userId
        });
        await newRoom.save();

        const io = getIo();
        io.emit('room_update');

        res.status(201).json({ message: 'Room created successfully', room: newRoom });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

const getRooms = async (req, res) => {
    try {
        const rooms = await Room.find();
        res.status(200).json({ rooms });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

const getRoomById = async (req, res) => {
    try {
        const roomId = req.params.id;
        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }
        res.status(200).json({
            message: 'Room retrieved successfully',
            room
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

const updateRoom = async (req, res) => {
    try {
        const roomId = req.params.id;

        const {
            roomNo,
            description,
            roomType,
            capacity,
            occupiedBeds,
            rent,
            status,
            acType
        } = req.body;

        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        if (roomNo !== undefined) room.roomNo = roomNo;
        if (description !== undefined) room.description = description;
        if (roomType !== undefined) room.roomType = roomType;
        if (capacity !== undefined) room.capacity = capacity;
        if (occupiedBeds !== undefined) room.occupiedBeds = occupiedBeds;
        if (rent !== undefined) room.rent = rent;
        if (status !== undefined) room.status = status;
        if (acType !== undefined) room.acType = acType;

        if (req.files && req.files.length > 0) {
            const newImageUrls = await Promise.all(
                req.files.map(file => uploadImage(file.path))
            );
            room.Image = [...room.Image, ...newImageUrls];
        }

        await room.save();

        const io = getIo();
        io.emit('room_update');

        res.status(200).json({
            message: 'Room updated successfully',
            room
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const deleteRoom = async (req, res) => {
    try {
        const roomId = req.params.id;

        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        const getPublicIdFromUrl = (url) => {
            const parts = url.split("/upload/")[1];
            if (!parts) return null;
            const withoutVersion = parts.replace(/^v\d+\//, "");
            return withoutVersion.split(".")[0];
        };

        for (const imageUrl of room.Image) {
            const publicId = getPublicIdFromUrl(imageUrl);
            if (publicId) {
                await cloudinary.uploader.destroy(publicId);
            }
        }

        await Room.findByIdAndDelete(roomId);

        const io = getIo();
        io.emit('room_update');

        res.status(200).json({ message: 'Room deleted successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    CreateRoom,
    getRooms,
    getRoomById,
    updateRoom,
    deleteRoom,
}