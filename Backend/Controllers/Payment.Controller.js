const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../Models/Payment.Model');
const Booking = require('../Models/Booking.Model');
const Notification = require('../Models/Notification.Model');
const { getIo } = require('../Utils/Socket');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret'
});

// Student: Get my payments
const getMyPayments = async (req, res) => {
    try {
        const payments = await Payment.find({ student: req.userId })
            .sort({ dueDate: 1 })
            .populate('booking', 'room stayMonths checkIn checkOut')
            .populate('confirmedBy', 'name');

        console.log(`Fetching payments for user ${req.userId}, found ${payments.length} payments`);

        res.status(200).json({ payments });
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Get all payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .sort({ dueDate: 1 })
            .populate('student', 'name email phoneNo')
            .populate('booking', 'room stayMonths')
            .populate('confirmedBy', 'name');

        res.status(200).json({ payments });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Student: Create Razorpay order for online payment
const createOnlinePayment = async (req, res) => {
    try {
        const { paymentId } = req.body;

        if (!paymentId) {
            return res.status(400).json({ message: 'Payment ID is required' });
        }

        const payment = await Payment.findById(paymentId);
        if (!payment) {
            return res.status(404).json({ message: 'Payment record not found' });
        }

        if (!payment.student.equals(req.userId)) {
            console.error(`Payment student mismatch: payment.student=${payment.student}, req.userId=${req.userId}`);
            return res.status(403).json({ message: 'Unauthorized: This payment does not belong to you' });
        }

        if (payment.status === 'completed') {
            return res.status(400).json({ message: 'This payment has already been completed' });
        }

        if (!payment.amount || payment.amount <= 0) {
            return res.status(400).json({ message: 'Invalid payment amount' });
        }

        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            console.error('Razorpay credentials not configured');
            return res.status(500).json({ message: 'Payment gateway not configured. Please contact support.' });
        }

        const amountInPaise = Math.round(payment.amount * 100); // Razorpay uses paise

        const options = {
            amount: amountInPaise,
            currency: 'INR',
            receipt: `receipt_${payment._id}`,
            notes: {
                paymentType: payment.type,
                forMonth: payment.forMonth,
                studentId: req.userId
            }
        };

        console.log(`Creating Razorpay order for payment ${paymentId}: amount=${amountInPaise} paise (₹${payment.amount})`);

        const order = await razorpay.orders.create(options);

        console.log(`Razorpay order created successfully: ${order.id}`);

        payment.razorpayOrderId = order.id;
        payment.method = 'online';
        await payment.save();

        const io = getIo();
        io.emit('payment_update');

        res.status(200).json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        console.error('Razorpay order creation error:', error);

        // Provide more specific error messages
        let errorMessage = 'Failed to create payment order';
        if (error.message.includes('Invalid API key')) {
            errorMessage = 'Payment gateway configuration error. Please contact support.';
        } else if (error.message.includes('Network')) {
            errorMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('Timeout')) {
            errorMessage = 'Payment gateway timeout. Please try again.';
        } else {
            errorMessage = errorMessage + ': ' + (error.message || 'Unknown error');
        }

        res.status(500).json({
            message: errorMessage,
            error: error.message
        });
    }
};

// Student: Verify Razorpay payment
const verifyOnlinePayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: 'Missing payment verification details' });
        }

        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret')
            .update(body.toString())
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            console.error('Signature mismatch. Expected:', expectedSignature, 'Got:', razorpay_signature);
            return res.status(400).json({ message: 'Payment verification failed: Invalid signature' });
        }

        const payment = await Payment.findById(paymentId);
        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        payment.status = 'completed';
        payment.paidAt = new Date();
        payment.method = 'online';
        await payment.save();

        // Check if deposit, update booking
        if (payment.type === 'deposit') {
            await Booking.findByIdAndUpdate(payment.booking, { depositStatus: 'paid' });
        }

        // Activate booking if deposit paid
        const booking = await Booking.findById(payment.booking);
        if (booking && booking.status === 'confirmed') {
            const depositPayment = await Payment.findOne({
                booking: booking._id,
                type: 'deposit',
                status: 'completed'
            });
            if (depositPayment) {
                booking.status = 'active';
                await booking.save();
            }
        }

        // Notify student
        await Notification.create({
            recipient: payment.student,
            title: 'Payment Received',
            message: `Your ${payment.type} payment of ₹${payment.amount} for ${payment.forMonth} has been successfully processed.`,
            type: 'payment',
            link: '/my-payments'
        });

        const io = getIo();
        io.emit('payment_update');
        io.emit('booking_update');

        res.status(200).json({ message: 'Payment verified successfully', payment });
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ message: 'Verification error: ' + (error.message || 'Unknown error'), error: error.message });
    }
};

// Student: Select COD/Cash payment method
const selectCodPayment = async (req, res) => {
    try {
        const { paymentId } = req.body;

        const payment = await Payment.findById(paymentId);
        if (!payment) return res.status(404).json({ message: 'Payment not found' });
        if (!payment.student.equals(req.userId)) {
            return res.status(403).json({ message: 'Unauthorized: This payment does not belong to you' });
        }

        payment.method = 'cod';
        payment.notes = 'Student opted for Cash/COD. Awaiting staff confirmation.';
        await payment.save();

        const io = getIo();
        io.emit('payment_update');

        res.status(200).json({ message: 'COD selected. Please pay at the hostel office.', payment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Confirm COD/Cash payment
const confirmCashPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) return res.status(404).json({ message: 'Payment not found' });

        payment.status = 'completed';
        payment.paidAt = new Date();
        payment.confirmedBy = req.userId;
        payment.method = payment.method === 'cod' ? 'cod' : 'cash';
        await payment.save();

        if (payment.type === 'deposit') {
            await Booking.findByIdAndUpdate(payment.booking, { depositStatus: 'paid' });
        }

        // Activate booking if deposit paid
        const booking = await Booking.findById(payment.booking);
        if (booking && booking.status === 'confirmed') {
            const depositPayment = await Payment.findOne({
                booking: booking._id,
                type: 'deposit',
                status: 'completed'
            });
            if (depositPayment) {
                booking.status = 'active';
                await booking.save();
            }
        }

        await Notification.create({
            recipient: payment.student,
            title: 'Payment Confirmed',
            message: `Your ${payment.type} payment of ₹${payment.amount} for ${payment.forMonth} has been confirmed.`,
            type: 'payment',
            link: '/my-payments'
        });

        const io = getIo();
        io.emit('payment_update');
        io.emit('booking_update');
        io.emit('notification_update', { userId: payment.student });

        res.status(200).json({ message: 'Payment confirmed', payment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get payment stats
const getPaymentStats = async (req, res) => {
    try {
        const totalCollected = await Payment.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const totalPending = await Payment.aggregate([
            { $match: { status: 'pending' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        const overduePayments = await Payment.countDocuments({
            status: 'pending',
            dueDate: { $lt: new Date() },
            $or: [
                { extensionDate: { $exists: false } }, // No extension
                { extensionDate: { $lt: new Date() } } // Extension expired
            ]
        });

        res.status(200).json({
            collected: totalCollected[0]?.total || 0,
            pending: totalPending[0]?.total || 0,
            overdueCount: overduePayments
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Student: Submit reason for late payment
const submitDelayReason = async (req, res) => {
    try {
        const { paymentId, reason } = req.body;

        const payment = await Payment.findById(paymentId);
        if (!payment) return res.status(404).json({ message: 'Payment not found' });
        if (!payment.student.equals(req.userId)) {
            return res.status(403).json({ message: 'Unauthorized: This payment does not belong to you' });
        }

        payment.delayReason = reason;
        await payment.save();

        const io = getIo();
        io.emit('payment_update');

        res.status(200).json({ message: 'Reason submitted successfully', payment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Grant extension for late payment
const grantExtension = async (req, res) => {
    try {
        const { paymentId, extensionDate, message } = req.body;

        const payment = await Payment.findById(paymentId);
        if (!payment) return res.status(404).json({ message: 'Payment not found' });

        payment.extensionDate = new Date(extensionDate);
        payment.extensionMessage = message;
        payment.extensionGrantedBy = req.userId;
        await payment.save();

        // Notify student
        await Notification.create({
            recipient: payment.student,
            title: 'Payment Extension Granted',
            message: `Warden has granted an extension until ${new Date(extensionDate).toLocaleDateString()}. Note: ${message}`,
            type: 'payment',
            link: '/my-payments'
        });

        const io = getIo();
        io.emit('payment_update');
        io.emit('notification_update', { userId: payment.student });

        res.status(200).json({ message: 'Extension granted successfully', payment });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    getMyPayments,
    getAllPayments,
    createOnlinePayment,
    verifyOnlinePayment,
    selectCodPayment,
    confirmCashPayment,
    getPaymentStats,
    submitDelayReason,
    grantExtension
};
