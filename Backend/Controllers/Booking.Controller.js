const Booking = require('../Models/Booking.Model');
const Room = require('../Models/Room.Model');
const User = require('../Models/User.Model');
const Payment = require('../Models/Payment.Model');
const Notification = require('../Models/Notification.Model');
const { getIo } = require('../Utils/Socket');

// Student: Request booking (express interest)
const requestBooking = async (req, res) => {
    try {
        const { roomId, stayMonths = 3, checkIn } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        if (room.status !== 'available') {
            return res.status(400).json({ message: 'Room is not available' });
        }

        if (!stayMonths || stayMonths < 1 || stayMonths > 48) {
            return res.status(400).json({ message: 'Stay duration must be between 1 and 48 months' });
        }

        const student = await User.findById(req.userId);
        if (!student) {
            return res.status(400).json({ message: 'User not found' });
        }

        // Check if student already has a pending, confirmed, or active booking
        const existingBooking = await Booking.findOne({
            student: req.userId,
            status: { $in: ['pending', 'confirmed', 'active'] }
        });
        if (existingBooking) {
            return res.status(400).json({ message: 'You already have an active booking request' });
        }

        // Check if already requested this room
        const existingRequest = await Booking.findOne({
            student: req.userId,
            room: roomId,
            status: 'pending'
        });
        if (existingRequest) {
            return res.status(400).json({ message: 'You have already requested this room' });
        }

        // Calculate check-out date
        const checkInDate = checkIn ? new Date(checkIn) : new Date();
        const checkOutDate = new Date(checkInDate);
        checkOutDate.setMonth(checkOutDate.getMonth() + stayMonths);

        const booking = await Booking.create({
            student: req.userId,
            room: roomId,
            bedNumber: 1,
            checkIn: checkInDate,
            checkOut: checkOutDate,
            stayMonths: stayMonths,
            monthlyRent: room.rent,
            depositAmount: room.rent,
            status: 'pending',
            notes: `Booking request from student for ${stayMonths} months, check-in: ${checkInDate.toLocaleDateString()}`
        });

        // Notify student
        await Notification.create({
            recipient: req.userId,
            title: 'Request Submitted',
            message: `Your booking request for Room ${room.roomNo} (${stayMonths} months) has been submitted. Our team will review and contact you soon. First payment will be ₹${room.rent * 2} (1 month rent + 1 month deposit).`,
            type: 'booking_update',
            link: '/my-booking'
        });

        // Notify wardens/admins
        const wardens = await User.find({ role: { $in: ['warden', 'admin'] } });
        for (const warden of wardens) {
            await Notification.create({
                recipient: warden._id,
                title: 'New Booking Request',
                message: `${student.name} has requested Room ${room.roomNo} for ${stayMonths} months starting ${checkInDate.toLocaleDateString()}.`,
                type: 'booking_update',
                link: '/admin/bookings'
            });
        }

        const io = getIo();
        io.emit('booking_update');
        io.emit('notification_update', { userId: req.userId });

        const populatedBooking = await Booking.findById(booking._id)
            .populate('student', 'name email phoneNo')
            .populate('room', 'roomNo roomType rent');

        res.status(201).json({
            message: 'Booking request submitted successfully',
            booking: populatedBooking
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Approve pending booking request
const approveBooking = async (req, res) => {
    try {
        const { bedNumber, checkIn, checkOut, stayMonths, depositAdjustedTo, notes } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.status !== 'pending') {
            return res.status(400).json({ message: 'Only pending bookings can be approved' });
        }

        const room = await Room.findById(booking.room);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        if (room.occupiedBeds >= room.capacity) {
            return res.status(400).json({ message: 'Room is fully occupied' });
        }

        // Update booking with approval details
        booking.bedNumber = bedNumber;
        booking.checkIn = new Date(checkIn);
        booking.checkOut = new Date(checkOut);
        booking.stayMonths = stayMonths;
        booking.depositAdjustedTo = depositAdjustedTo || 'none';
        booking.status = 'confirmed';
        booking.approvedBy = req.userId;
        booking.notes = notes || booking.notes;
        await booking.save();

        // Update room occupancy
        room.occupiedBeds += 1;
        if (room.occupiedBeds >= room.capacity) {
            room.status = 'occupied';
        }
        await room.save();

        // Generate payment records: First payment = 1 month rent + 1 month deposit
        const startDate = new Date(checkIn);
        
        // First payment (Month 1): Due on 5th of first month - includes rent + deposit
        const firstMonth = new Date(startDate);
        const firstDueDate = new Date(firstMonth);
        firstDueDate.setDate(5);
        const firstMonthStr = `${firstMonth.getFullYear()}-${String(firstMonth.getMonth() + 1).padStart(2, '0')}`;

        await Payment.create({
            student: booking.student,
            booking: booking._id,
            type: 'rent',
            amount: room.rent * 2, // 1 month rent + 1 month deposit
            method: 'online',
            status: 'pending',
            dueDate: firstDueDate,
            forMonth: firstMonthStr,
            notes: `First payment: 1 month rent (₹${room.rent}) + 1 month advance deposit (₹${room.rent})`,
            meta: { hasDeposit: true, depositAmount: room.rent, rentAmount: room.rent }
        });

        // Subsequent months (Month 2 onwards)
        for (let i = 1; i < stayMonths; i++) {
            const rentMonth = new Date(startDate);
            rentMonth.setMonth(rentMonth.getMonth() + i);
            const monthStr = `${rentMonth.getFullYear()}-${String(rentMonth.getMonth() + 1).padStart(2, '0')}`;

            // If deposit is adjusted to last month, mark last month as paid
            const isLastMonth = i === stayMonths - 1 && depositAdjustedTo === 'last_month_rent';

            const dueDate = new Date(rentMonth);
            dueDate.setDate(5); // Due on 5th of each month

            await Payment.create({
                student: booking.student,
                booking: booking._id,
                type: 'rent',
                amount: room.rent,
                method: isLastMonth ? 'cash' : 'online',
                status: isLastMonth ? 'completed' : 'pending',
                dueDate,
                forMonth: monthStr,
                paidAt: isLastMonth ? new Date() : null,
                notes: isLastMonth ? 'Adjusted from security deposit' : `Monthly rent for ${monthStr}`
            });
        }

        // Notify student with detailed payment information
        const student = await User.findById(booking.student);
        await Notification.create({
            recipient: booking.student,
            title: 'Booking Approved! 🎉',
            message: `Your stay in Room ${room.roomNo}, Bed #${bedNumber} is confirmed! First payment: ₹${room.rent * 2} (1 month rent + 1 month deposit) due by ${new Date(firstDueDate).toLocaleDateString()}. Stay duration: ${stayMonths} months. You'll receive payment reminders 5, 3, and 1 day(s) before each due date.`,
            type: 'booking_update',
            link: '/my-payments'
        });

        // Notify student: Payment schedule details
        await Notification.create({
            recipient: booking.student,
            title: 'Payment Schedule',
            message: `Your stay runs from ${new Date(checkIn).toLocaleDateString()} to ${new Date(checkOut).toLocaleDateString()}. Monthly rent: ₹${room.rent}. All payments due on the 5th of each month.`,
            type: 'general',
            link: '/my-payments'
        });

        const io = getIo();
        io.emit('booking_update');
        io.emit('room_update');
        io.emit('payment_update');
        io.emit('notification_update', { userId: booking.student });

        const populatedBooking = await Booking.findById(booking._id)
            .populate('student', 'name email phoneNo')
            .populate('room', 'roomNo roomType rent')
            .populate('approvedBy', 'name');

        res.status(200).json({ message: 'Booking approved successfully', booking: populatedBooking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Reject pending booking request
const rejectBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.status !== 'pending') {
            return res.status(400).json({ message: 'Only pending bookings can be rejected' });
        }

        booking.status = 'cancelled';
        await booking.save();

        // Notify student
        await Notification.create({
            recipient: booking.student,
            title: 'Booking Request Rejected',
            message: 'Your booking request has been rejected. You can submit a new request for other available rooms.',
            type: 'booking_update',
            link: '/rooms'
        });

        const io = getIo();
        io.emit('booking_update');
        io.emit('notification_update', { userId: booking.student });

        res.status(200).json({ message: 'Booking rejected successfully', booking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Create booking (assign room to student)
const createBooking = async (req, res) => {
    try {
        const { studentId, roomId, bedNumber, checkIn, checkOut, stayMonths, depositAdjustedTo, notes } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        if (room.occupiedBeds >= room.capacity) {
            return res.status(400).json({ message: 'Room is fully occupied' });
        }

        const student = await User.findById(studentId);
        if (!student || student.role !== 'student') {
            return res.status(400).json({ message: 'Invalid student' });
        }

        // Check if student already has an active booking
        const existingBooking = await Booking.findOne({
            student: studentId,
            status: { $in: ['pending', 'confirmed', 'active'] }
        });
        if (existingBooking) {
            return res.status(400).json({ message: 'Student already has an active booking' });
        }

        const booking = await Booking.create({
            student: studentId,
            room: roomId,
            bedNumber,
            checkIn,
            checkOut,
            stayMonths,
            monthlyRent: room.rent,
            depositAmount: room.rent, // 1 month deposit
            depositAdjustedTo: depositAdjustedTo || 'none',
            status: 'confirmed',
            approvedBy: req.userId,
            notes
        });

        // Update room occupancy
        room.occupiedBeds += 1;
        if (room.occupiedBeds >= room.capacity) {
            room.status = 'occupied';
        }
        await room.save();

        // Create deposit payment record
        await Payment.create({
            student: studentId,
            booking: booking._id,
            type: 'deposit',
            amount: room.rent,
            method: 'cash',
            status: 'pending',
            dueDate: new Date(),
            forMonth: 'deposit',
            notes: 'Security deposit (1 month rent)'
        });

        // Generate monthly rent payment records
        const startDate = new Date(checkIn);
        for (let i = 0; i < stayMonths; i++) {
            const rentMonth = new Date(startDate);
            rentMonth.setMonth(rentMonth.getMonth() + i);
            const monthStr = `${rentMonth.getFullYear()}-${String(rentMonth.getMonth() + 1).padStart(2, '0')}`;

            // If deposit is adjusted to last month, mark last month as paid
            const isLastMonth = i === stayMonths - 1 && depositAdjustedTo === 'last_month_rent';

            const dueDate = new Date(rentMonth);
            dueDate.setDate(5); // Due on 5th of each month

            await Payment.create({
                student: studentId,
                booking: booking._id,
                type: 'rent',
                amount: room.rent,
                method: isLastMonth ? 'cash' : 'online',
                status: isLastMonth ? 'completed' : 'pending',
                dueDate,
                forMonth: monthStr,
                paidAt: isLastMonth ? new Date() : null,
                notes: isLastMonth ? 'Adjusted from security deposit' : ''
            });
        }

        // Notify student
        await Notification.create({
            recipient: studentId,
            title: 'Room Assigned!',
            message: `You have been assigned to Room ${room.roomNo}, Bed #${bedNumber}. Monthly rent: ₹${room.rent}.`,
            type: 'booking_update',
            link: '/my-booking'
        });

        const io = getIo();
        io.emit('booking_update');
        io.emit('room_update');
        io.emit('payment_update');
        io.emit('notification_update', { userId: studentId });

        const populatedBooking = await Booking.findById(booking._id)
            .populate('student', 'name email phoneNo')
            .populate('room', 'roomNo roomType rent')
            .populate('approvedBy', 'name');

        res.status(201).json({ message: 'Room assigned successfully', booking: populatedBooking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Get all bookings
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .sort({ createdAt: -1 })
            .populate('student', 'name email phoneNo image')
            .populate('room', 'roomNo roomType rent capacity occupiedBeds')
            .populate('approvedBy', 'name');

        res.status(200).json({ bookings });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Student: Get my booking
const getMyBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            student: req.userId,
            status: { $in: ['pending', 'confirmed', 'active'] }
        })
            .populate('room', 'roomNo roomType rent capacity occupiedBeds Image acType description')
            .populate('approvedBy', 'name');

        res.status(200).json({ booking });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Staff: Update booking status
const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        const oldStatus = booking.status;
        booking.status = status;
        booking.approvedBy = req.userId;
        await booking.save();

        // If transitioning from pending to confirmed, process payments
        if (oldStatus === 'pending' && status === 'confirmed') {
            const room = await Room.findById(booking.room);

            // Update room occupancy
            room.occupiedBeds += 1;
            if (room.occupiedBeds >= room.capacity) {
                room.status = 'occupied';
            }
            await room.save();

            // Create deposit payment record
            await Payment.create({
                student: booking.student,
                booking: booking._id,
                type: 'deposit',
                amount: booking.depositAmount,
                method: 'cash',
                status: 'pending',
                dueDate: new Date(),
                forMonth: 'deposit',
                notes: 'Security deposit (1 month rent)'
            });

            // Generate monthly rent payment records
            const startDate = new Date(booking.checkIn);
            for (let i = 0; i < booking.stayMonths; i++) {
                const rentMonth = new Date(startDate);
                rentMonth.setMonth(rentMonth.getMonth() + i);
                const monthStr = `${rentMonth.getFullYear()}-${String(rentMonth.getMonth() + 1).padStart(2, '0')}`;

                const dueDate = new Date(rentMonth);
                dueDate.setDate(5); // Due on 5th of each month

                await Payment.create({
                    student: booking.student,
                    booking: booking._id,
                    type: 'rent',
                    amount: booking.monthlyRent,
                    method: 'online',
                    status: 'pending',
                    dueDate,
                    forMonth: monthStr,
                    notes: ''
                });
            }

            await Notification.create({
                recipient: booking.student,
                title: 'Booking Approved!',
                message: `Your booking for Room ${room.roomNo} has been approved! Check your payments page for billing details.`,
                type: 'booking_update',
                link: '/my-booking'
            });
        }

        // If cancelling, free up the room
        if (status === 'cancelled' || status === 'completed') {
            const room = await Room.findById(booking.room);
            if (room && oldStatus !== 'pending') {
                room.occupiedBeds = Math.max(0, room.occupiedBeds - 1);
                if (room.occupiedBeds < room.capacity) {
                    room.status = 'available';
                }
                await room.save();
            }
        }

        // If cancelling, also cancel pending payments
        if (status === 'cancelled') {
            await Payment.updateMany(
                { booking: booking._id, status: 'pending' },
                { status: 'cancelled', notes: 'Admission cancelled by Warden.' }
            );
        }

        await Notification.create({
            recipient: booking.student,
            title: status === 'cancelled' ? 'Booking Rejected' : 'Booking Update',
            message: status === 'cancelled'
                ? `Your booking request has been rejected.`
                : `Your booking status changed from ${oldStatus} to ${status}.`,
            type: 'booking_update',
            link: '/my-booking'
        });

        const io = getIo();
        io.emit('booking_update');
        io.emit('room_update');
        io.emit('payment_update');
        io.emit('notification_update', { userId: booking.student });

        res.status(200).json({ message: 'Booking updated', booking });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Get available students (no active booking)
const getAvailableStudents = async (req, res) => {
    try {
        const bookedStudentIds = await Booking.distinct('student', {
            status: { $in: ['pending', 'confirmed', 'active'] }
        });

        const students = await User.find({
            role: 'student',
            isActive: true,
            _id: { $nin: bookedStudentIds }
        }).select('name email phoneNo');

        res.status(200).json({ students });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    requestBooking,
    createBooking,
    approveBooking,
    rejectBooking,
    getAllBookings,
    getMyBooking,
    updateBookingStatus,
    getAvailableStudents
};
