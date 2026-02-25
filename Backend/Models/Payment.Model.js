const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    type: {
        type: String,
        enum: ['deposit', 'rent', 'fine', 'other'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    // Payment method
    method: {
        type: String,
        enum: ['online', 'cod', 'cash', 'upi'],
        required: true
    },
    // For Razorpay
    razorpayOrderId: {
        type: String
    },
    razorpayPaymentId: {
        type: String
    },
    razorpaySignature: {
        type: String
    },
    // Status
    status: {
        type: String,
        enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
        default: 'pending'
    },
    // Which month this rent covers
    forMonth: {
        type: String // e.g. "2026-03"
    },
    dueDate: {
        type: Date
    },
    paidAt: {
        type: Date
    },
    // Staff who confirmed COD/cash
    confirmedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    notes: {
        type: String,
        default: ''
    },
    // New fields for late payment workflow
    delayReason: {
        type: String,
        default: ''
    },
    extensionDate: {
        type: Date
    },
    extensionMessage: {
        type: String,
        default: ''
    },
    extensionGrantedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    // Metadata for tracking payment details
    meta: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
