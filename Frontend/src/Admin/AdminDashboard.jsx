import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users, Hotel, PlusCircle, ArrowUpRight, BarChart3,
    Settings, Megaphone, MessageSquare, ShieldCheck,
    CreditCard, Bed, IndianRupee, AlertCircle, CheckCircle2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSocket } from '../Context/SocketContext';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalRooms: 0, availableRooms: 0, totalUsers: 0,
        activeNotices: 0, pendingComplaints: 0, recentRooms: [],
        paymentStats: { collected: 0, pending: 0, overdueCount: 0 },
        activeBookings: 0
    });
    const [loading, setLoading] = useState(true);
    const API_URL = import.meta.env.VITE_API_URL;
    const socket = useSocket();

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const [roomsRes, usersRes, noticesRes, complaintsRes, paymentStatsRes, bookingsRes] = await Promise.all([
                axios.get(`${API_URL}/room/getRoom`),
                axios.get(`${API_URL}/user/users`, { headers }),
                axios.get(`${API_URL}/notice/active`, { headers }),
                axios.get(`${API_URL}/complaint/all`, { headers }),
                axios.get(`${API_URL}/payment/stats`, { headers }).catch(() => ({ data: { collected: 0, pending: 0, overdueCount: 0 } })),
                axios.get(`${API_URL}/booking/all`, { headers }).catch(() => ({ data: { bookings: [] } }))
            ]);

            const rooms = roomsRes.data.rooms;
            const bookings = bookingsRes.data.bookings || [];

            setStats({
                totalRooms: rooms.length,
                availableRooms: rooms.filter(r => r.status === 'available').length,
                totalUsers: usersRes.data.users.length,
                activeNotices: noticesRes.data.notices.length,
                pendingComplaints: complaintsRes.data.complaints.filter(c => c.status === 'pending').length,
                recentRooms: rooms.slice(-5).reverse(),
                paymentStats: paymentStatsRes.data,
                activeBookings: bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length
            });
        } catch (err) {
            console.error('Error fetching dashboard stats:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStats(); }, []);

    useEffect(() => {
        if (!socket) return;
        const events = ['room_update', 'notice_update', 'complaint_update', 'booking_update', 'payment_update', 'user_update'];
        events.forEach(e => socket.on(e, fetchStats));
        return () => events.forEach(e => socket.off(e, fetchStats));
    }, [socket]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#008DDA]"></div>
        </div>
    );

    const mainCards = [
        { label: 'Total Rooms', value: stats.totalRooms, icon: <Hotel />, color: 'bg-[#008DDA]' },
        { label: 'Active Bookings', value: stats.activeBookings, icon: <Bed />, color: 'bg-emerald-500' },
        { label: 'Pending Tickets', value: stats.pendingComplaints, icon: <MessageSquare />, color: 'bg-[#ACE2E1]' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 uppercase tracking-tighter">Admin Overview</h1>
                    <p className="text-gray-400 font-medium">Control center for hostel inventory, bookings & payments.</p>
                </div>
                <div className="flex gap-4">
                    <Link to="/admin/create-room" className="bg-[#008DDA] hover:bg-[#41C9E2] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-xl shadow-[#008DDA]/20 flex items-center gap-2">
                        <PlusCircle size={18} /> Add Room
                    </Link>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                {mainCards.map((card, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-8 group hover:translate-y-[-4px] transition-all duration-500">
                        <div className={`${card.color} text-white p-5 rounded-[1.5rem] shadow-lg`}>
                            {React.cloneElement(card.icon, { size: 32 })}
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{card.label}</p>
                            <h3 className="text-3xl font-black text-gray-800">{card.value}</h3>
                        </div>
                        <ArrowUpRight className="ml-auto text-gray-200 group-hover:text-[#008DDA] transition-colors" size={24} />
                    </div>
                ))}
            </div>

            {/* Financial Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="bg-gradient-to-br from-green-50 to-green-100/50 p-8 rounded-[2.5rem] shadow-lg border border-green-100 flex items-center gap-6">
                    <div className="bg-green-500 text-white p-4 rounded-[1.5rem]">
                        <CheckCircle2 size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-green-600/60">Collected</p>
                        <h3 className="text-2xl font-black text-green-700">₹{stats.paymentStats.collected.toLocaleString()}</h3>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 p-8 rounded-[2.5rem] shadow-lg border border-orange-100 flex items-center gap-6">
                    <div className="bg-orange-500 text-white p-4 rounded-[1.5rem]">
                        <IndianRupee size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-orange-600/60">Pending</p>
                        <h3 className="text-2xl font-black text-orange-700">₹{stats.paymentStats.pending.toLocaleString()}</h3>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100/50 p-8 rounded-[2.5rem] shadow-lg border border-red-100 flex items-center gap-6">
                    <div className="bg-red-500 text-white p-4 rounded-[1.5rem]">
                        <AlertCircle size={28} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-red-600/60">Overdue</p>
                        <h3 className="text-2xl font-black text-red-700">{stats.paymentStats.overdueCount} Payments</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Recent Rooms Table */}
                <div className="lg:col-span-2 bg-white rounded-[3rem] shadow-xl overflow-hidden border border-gray-100">
                    <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                        <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter flex items-center gap-3">
                            <BarChart3 size={24} className="text-[#008DDA]" /> Registry Pulse
                        </h2>
                        <Link to="/rooms" className="text-[10px] font-black uppercase tracking-widest text-[#008DDA] hover:underline">Full Inventory</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-400 uppercase text-[10px] font-black tracking-widest">
                                <tr>
                                    <th className="px-10 py-6">Reference</th>
                                    <th className="px-10 py-6">Category</th>
                                    <th className="px-10 py-6">Status</th>
                                    <th className="px-10 py-6">Occupancy</th>
                                    <th className="px-10 py-6 text-right">Settings</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {stats.recentRooms.map((room) => (
                                    <tr key={room._id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-10 py-6">
                                            <p className="font-bold text-gray-800 uppercase tracking-tighter">Room {room.roomNo}</p>
                                            <p className="text-[9px] font-bold text-gray-300">₹{room.rent}/mo</p>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className="bg-[#F7EEDD] text-[#008DDA] px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-[#008DDA]/10">
                                                {room.roomType}
                                            </span>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${room.status === 'available' ? 'bg-green-50 text-green-500' : room.status === 'maintenance' ? 'bg-yellow-50 text-yellow-500' : 'bg-red-50 text-red-500'}`}>
                                                {room.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-6 font-bold text-gray-700">{room.occupiedBeds}/{room.capacity}</td>
                                        <td className="px-10 py-6 text-right">
                                            <Link to={`/admin/edit-room/${room._id}`} className="inline-flex items-center justify-center w-10 h-10 bg-gray-50 group-hover:bg-[#ACE2E1] group-hover:text-[#008DDA] rounded-xl text-gray-300 transition-all">
                                                <Settings size={18} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Shortcuts */}
                <div className="space-y-8">
                    <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-gray-100">
                        <h2 className="text-xl font-black text-gray-800 uppercase tracking-tighter mb-8">Quick Terminal</h2>
                        <div className="space-y-4">
                            {[
                                { to: '/admin/bookings', label: 'Room Assignments', icon: <Bed />, desc: `${stats.activeBookings} active bookings` },
                                { to: '/admin/payments', label: 'Payment Ledger', icon: <CreditCard />, desc: `₹${stats.paymentStats.pending.toLocaleString()} pending` },
                                { to: '/admin/users', label: 'Student Registry', icon: <Users />, desc: `${stats.totalUsers} registered users` },
                                { to: '/admin/notices', label: 'Broadcast System', icon: <Megaphone />, desc: `${stats.activeNotices} active notices` },
                                { to: '/admin/complaints', label: 'Resolution Hub', icon: <MessageSquare />, desc: `${stats.pendingComplaints} pending tickets` }
                            ].map((link, idx) => (
                                <Link key={idx} to={link.to}
                                    className="w-full bg-gray-50/50 hover:bg-[#F7EEDD]/50 border border-transparent hover:border-[#ACE2E1] p-5 rounded-[2rem] flex items-center gap-5 transition-all group">
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#008DDA] shadow-sm group-hover:scale-110 transition-transform">
                                        {React.cloneElement(link.icon, { size: 24 })}
                                    </div>
                                    <div className="text-left">
                                        <p className="font-black text-gray-800 uppercase tracking-tighter text-sm leading-none">{link.label}</p>
                                        <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{link.desc}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#008DDA] p-10 rounded-[3rem] shadow-xl text-white relative overflow-hidden group">
                        <div className="relative z-10">
                            <h3 className="text-xl font-black uppercase tracking-tighter mb-2">Staff Support</h3>
                            <p className="text-white/70 text-sm font-medium mb-8 leading-relaxed">Need technical assistance with the portal? Access the management manual or contact our dev team.</p>
                            <button className="bg-white text-[#008DDA] px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-black/10 active:scale-95 transition-all">Get Support</button>
                        </div>
                        <ShieldCheck className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700" size={160} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
