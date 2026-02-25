const cron = require('node-cron');
const Payment = require('../Models/Payment.Model');
const Notification = require('../Models/Notification.Model');
const Booking = require('../Models/Booking.Model');

let ioInstance = null;

const initCronJobs = (io) => {
    ioInstance = io;

    // Run daily at 9 AM — check for rent due in 5 days
    cron.schedule('0 9 * * *', async () => {
        console.log('[CRON] Checking rent reminders...');
        try {
            const fiveDaysFromNow = new Date();
            fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Find payments due within next 5 days that aren't paid
            const upcomingPayments = await Payment.find({
                status: 'pending',
                type: 'rent',
                dueDate: {
                    $gte: today,
                    $lte: fiveDaysFromNow
                }
            }).populate('booking');

            for (const payment of upcomingPayments) {
                const daysLeft = Math.ceil((payment.dueDate - today) / (1000 * 60 * 60 * 24));

                // Only notify if 5 days, 3 days, or 1 day left
                if (daysLeft === 5 || daysLeft === 3 || daysLeft === 1) {
                    const existingNotification = await Notification.findOne({
                        recipient: payment.student,
                        type: 'rent_reminder',
                        'meta.paymentId': payment._id.toString(),
                        'meta.daysLeft': daysLeft,
                        createdAt: { $gte: today }
                    });

                    if (!existingNotification) {
                        await Notification.create({
                            recipient: payment.student,
                            title: `Rent Due in ${daysLeft} Day${daysLeft > 1 ? 's' : ''}`,
                            message: `Your monthly rent of ₹${payment.amount} for ${payment.forMonth} is due on ${new Date(payment.dueDate).toLocaleDateString()}. Please pay on time to avoid penalties.`,
                            type: 'rent_reminder',
                            link: '/my-payments',
                            meta: {
                                paymentId: payment._id.toString(),
                                daysLeft,
                                amount: payment.amount
                            }
                        });

                        if (ioInstance) {
                            ioInstance.emit('notification_update', { userId: payment.student });
                        }
                    }
                }
            }

            // Also check overdue payments
            const overduePayments = await Payment.find({
                status: 'pending',
                type: 'rent',
                dueDate: { $lt: today }
            });

            for (const payment of overduePayments) {
                const daysPastDue = Math.ceil((today - payment.dueDate) / (1000 * 60 * 60 * 24));

                // Remind every 3 days for overdue
                if (daysPastDue % 3 === 0) {
                    await Notification.create({
                        recipient: payment.student,
                        title: '⚠️ Rent Overdue',
                        message: `Your rent of ₹${payment.amount} for ${payment.forMonth} is ${daysPastDue} day(s) overdue. Please clear your dues immediately.`,
                        type: 'rent_reminder',
                        link: '/my-payments',
                        meta: {
                            paymentId: payment._id.toString(),
                            overdue: true,
                            daysPastDue
                        }
                    });

                    if (ioInstance) {
                        ioInstance.emit('notification_update', { userId: payment.student });
                    }
                }
            }

            console.log(`[CRON] Processed ${upcomingPayments.length} upcoming, ${overduePayments.length} overdue payments`);
        } catch (error) {
            console.error('[CRON] Rent reminder error:', error);
        }
    });

    console.log('[CRON] Rent reminder cron jobs initialized');
};

module.exports = { initCronJobs };
