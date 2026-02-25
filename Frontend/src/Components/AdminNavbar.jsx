import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import { useSocket } from '../Context/SocketContext';
import axios from 'axios';
import {
    LayoutDashboard, User, LogOut, Hotel, Users, Bell,
    Search, ShieldCheck, Megaphone, MessageSquare,
    Bed, CreditCard
} from 'lucide-react';

const AdminNavbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const socket = useSocket();
    const API_URL = import.meta.env.VITE_API_URL;
    const [unread, setUnread] = useState(0);

    const fetchUnread = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/notification/my`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUnread(res.data.unreadCount);
        } catch (e) { }
    };

    useEffect(() => { if (user) fetchUnread(); }, [user]);

    useEffect(() => {
        if (!socket || !user) return;
        const handler = () => fetchUnread();
        socket.on('notification_update', handler);
        socket.on('booking_update', handler);
        socket.on('payment_update', handler);
        return () => {
            socket.off('notification_update', handler);
            socket.off('booking_update', handler);
            socket.off('payment_update', handler);
        };
    }, [socket, user]);

    const handleLogout = () => { logout(); navigate('/login'); };

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    <div className="flex items-center gap-10">
                        <Link to="/dashboard" className="flex items-center gap-2 group">
                            <div className="w-10 h-10 bg-[#008DDA] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#008DDA]/20 group-hover:scale-110 transition-transform">
                                <ShieldCheck size={24} />
                            </div>
                            <div>
                                <h1 className="text-sm font-black text-gray-800 uppercase tracking-tighter leading-none">Admin Panel</h1>
                                <p className="text-[10px] font-bold text-[#41C9E2] uppercase tracking-[0.2em] mt-1">Hostel Hub</p>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden md:flex items-center gap-1 mr-4">
                            {[
                                { to: '/dashboard', icon: <LayoutDashboard size={20} />, title: 'Dashboard' },
                                { to: '/admin/bookings', icon: <Bed size={20} />, title: 'Bookings' },
                                { to: '/admin/payments', icon: <CreditCard size={20} />, title: 'Payments' },
                                { to: '/admin/users', icon: <Users size={20} />, title: 'Users' },
                                { to: '/admin/notices', icon: <Megaphone size={20} />, title: 'Notices' },
                                { to: '/admin/complaints', icon: <MessageSquare size={20} />, title: 'Complaints' },
                            ].map((link) => (
                                <Link key={link.to} to={link.to}
                                    className={`p-3 rounded-xl transition-all ${isActive(link.to) ? 'bg-[#008DDA]/5 text-[#008DDA]' : 'text-gray-400 hover:text-[#008DDA] hover:bg-gray-50'
                                        }`}
                                    title={link.title}>
                                    {link.icon}
                                </Link>
                            ))}
                        </div>

                        <div className="h-8 w-px bg-gray-100 mx-2"></div>

                        <Link to="/admin/notifications" className="relative p-3 text-gray-400 hover:text-[#008DDA] transition-all">
                            <Bell size={22} />
                            {unread > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-red-500 rounded-full text-[9px] font-black text-white flex items-center justify-center border-2 border-white animate-pulse">
                                    {unread > 9 ? '9+' : unread}
                                </span>
                            )}
                        </Link>

                        <Link to="/admin/profile" className="flex items-center gap-3 p-1.5 ml-2 rounded-2xl border border-transparent hover:border-gray-100 hover:bg-gray-50 transition-all group">
                            <div className="w-9 h-9 bg-[#F7EEDD] rounded-xl flex items-center justify-center text-[#008DDA] font-black uppercase text-xs">
                                {user.name.charAt(0)}
                            </div>
                            <div className="hidden sm:block text-left">
                                <p className="text-xs font-black text-gray-800 leading-none">{user.name.split(' ')[0]}</p>
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">{user.role}</p>
                            </div>
                        </Link>

                        <button onClick={handleLogout}
                            className="ml-2 w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                            title="Sign Out">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default AdminNavbar;
