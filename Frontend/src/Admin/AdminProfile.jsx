import React from 'react';
import { useAuth } from '../Context/AuthContext';
import { Link } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    Shield,
    Calendar,
    Edit,
    ArrowLeft,
    LayoutDashboard,
    Hotel,
    Users
} from 'lucide-react';

const AdminProfile = () => {
    const { user, logout } = useAuth();
    const API_URL = import.meta.env.VITE_API_URL;

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <Link to="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-[#008DDA] font-bold mb-8 transition-colors">
                <ArrowLeft size={20} /> Dashboard
            </Link>

            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100">
                <div className="bg-[#008DDA] p-12 text-white flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
                    <div className="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur-md p-1 border-2 border-white/30 overflow-hidden shrink-0">
                        {user.image ? (
                            <img src={`${API_URL}/${user.image}`} alt={user.name} className="w-full h-full object-cover rounded-2xl" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/50">
                                <User size={64} />
                            </div>
                        )}
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-3 mb-2 justify-center md:justify-start">
                            <h1 className="text-4xl font-black">{user.name}</h1>
                            <span className="px-3 py-1 bg-white text-[#008DDA] rounded-full text-[10px] font-black uppercase tracking-widest">
                                {user.role}
                            </span>
                        </div>
                        <p className="text-white/70 font-medium flex items-center justify-center md:justify-start gap-2">
                            <Shield size={16} /> Official Staff Account
                        </p>
                    </div>
                    <div className="md:ml-auto">
                        <Link to="/update-profile" className="bg-white text-[#008DDA] px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-[#F7EEDD] transition-all">
                            <Edit size={18} /> Edit
                        </Link>
                    </div>
                </div>

                <div className="p-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-8">
                            <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Contact Information</h3>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#F7EEDD] rounded-2xl flex items-center justify-center text-[#008DDA]">
                                        <Mail size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-300 uppercase">Email</p>
                                        <p className="font-bold text-gray-700">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#F7EEDD] rounded-2xl flex items-center justify-center text-[#008DDA]">
                                        <Phone size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-300 uppercase">Phone</p>
                                        <p className="font-bold text-gray-700">{user.phone || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-[#F7EEDD] rounded-2xl flex items-center justify-center text-[#008DDA]">
                                        <Calendar size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-300 uppercase">Joined</p>
                                        <p className="font-bold text-gray-700">{new Date(user.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <h3 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Quick Shortcuts</h3>
                            <div className="grid grid-cols-1 gap-4">
                                <Link to="/dashboard" className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:border-[#008DDA] hover:bg-[#F7EEDD]/30 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <LayoutDashboard className="text-gray-400 group-hover:text-[#008DDA]" />
                                            <span className="font-bold text-gray-700">Go to Dashboard</span>
                                        </div>
                                    </div>
                                </Link>
                                <Link to="/admin/users" className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:border-[#008DDA] hover:bg-[#F7EEDD]/30 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <Users className="text-gray-400 group-hover:text-[#008DDA]" />
                                            <span className="font-bold text-gray-700">Manage Users</span>
                                        </div>
                                    </div>
                                </Link>
                                <Link to="/rooms" className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:border-[#008DDA] hover:bg-[#F7EEDD]/30 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <Hotel className="text-gray-400 group-hover:text-[#008DDA]" />
                                            <span className="font-bold text-gray-700">View All Rooms</span>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 bg-red-50 p-8 rounded-[2rem] border border-red-100 flex items-center justify-between">
                        <div>
                            <h4 className="font-bold text-red-600">Session Management</h4>
                            <p className="text-sm text-red-400">Securely sign out of your staff account.</p>
                        </div>
                        <button onClick={logout} className="bg-red-500 text-white px-8 py-3 rounded-2xl font-bold hover:bg-red-600 transition-all">Sign Out</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
