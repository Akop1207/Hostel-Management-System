const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    bedNumber: {
        type: Number,
        required: true
    },
    // Stay duration
    checkIn: {
        type: Date,
        required: true
    },
    checkOut: {
        type: Date,
        required: true
    },
    stayMonths: {
        type: Number,
        required: true,
        min: 1
    },
    monthlyRent: {
        type: Number,
        required: true
    },
    // Deposit handling
    depositAmount: {
        type: Number,
        required: true
    },
    depositStatus: {
        type: String,
        enum: ['pending', 'paid', 'adjusted', 'refunded'],
        default: 'pending'
    },
    depositAdjustedTo: {
        type: String,
        enum: ['none', 'last_month_rent', 'paid_separately'],
        default: 'none'
    },
    // Booking status
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
        default: 'pending'
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    // Notes
    notes: {
        type: String,
        default: ''
    }
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
