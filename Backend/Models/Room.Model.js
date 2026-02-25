const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
    roomNo: {
        type: Number,   
        required: true,
        unique: true,
        min: 1
    },
    description: {
        type: String,
        required: true
    },
    roomType: {
        type: String,
        required: true
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    occupiedBeds: {
        type: Number,
        default: 0
    },
    Image: {
        type: [String],
        required: true
    },
    rent: {
        type: Number,
        required: true  
    },
    acType: {
        type: String,
        enum: ['AC', 'Non-AC'],
        required: true
    },
    status: {
        type: String,
        enum: ['available', 'occupied', 'maintenance'],
        default: 'available'
    },
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

const Room = mongoose.model('Room', RoomSchema);

module.exports = Room;

    