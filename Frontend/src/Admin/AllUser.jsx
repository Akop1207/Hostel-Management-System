import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Users,
    Search,
    Mail,
    Phone,
    User as UserIcon,
    ArrowLeft,
    Shield,
    GraduationCap,
    Calendar,
    Power,
    Trash2,
    ShieldCheck,
    AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

import { useSocket } from '../Context/SocketContext';

const StudentManagement = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('student');
    const navigate = useNavigate();
    const socket = useSocket();

    const API_URL = import.meta.env.VITE_API_URL;

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/user/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data.users);
            setFilteredUsers(res.data.users.filter(u => u.role === 'student'));
        } catch (err) {
            toast.error('Failed to load registry');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (!socket) return;
        socket.on('user_update', fetchUsers);
        return () => socket.off('user_update', fetchUsers);
    }, [socket]);

    useEffect(() => {
        let result = users;
        if (searchTerm) {
            result = result.filter(u =>
                u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (roleFilter !== 'all') {
            result = result.filter(u => u.role === roleFilter);
        }
        setFilteredUsers(result);
    }, [searchTerm, roleFilter, users]);

    const handleToggleStatus = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.patch(`${API_URL}/user/toggle-status/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(res.data.message);
            fetchUsers();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('IRREVERSIBLE ACTION: Delete this account permanently?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/user/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Account purged from registry');
            fetchUsers();
        } catch (err) {
            toast.error('Purge failed');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)] bg-[#F7EEDD]/30">
            <div className="w-16 h-16 border-4 border-[#ACE2E1] border-t-[#008DDA] rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8">
                <div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-400 hover:text-[#008DDA] font-black uppercase text-[10px] tracking-widest mb-4 transition-all group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> System Core
                    </button>
                    <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter">Student Registry</h1>
                    <p className="text-gray-400 font-medium">Control tower for student access, status, and profile management.</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <div className="relative flex-1 sm:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                        <input
                            type="text"
                            placeholder="Find by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-5 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700"
                        />
                    </div>
                    <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                        {['all', 'student', 'warden', 'admin'].map((role) => (
                            <button
                                key={role}
                                onClick={() => setRoleFilter(role)}
                                className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${roleFilter === role
                                    ? 'bg-[#008DDA] text-white shadow-lg shadow-[#008DDA]/20'
                                    : 'text-gray-400 hover:text-[#41C9E2]'
                                    }`}
                            >
                                {role}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredUsers.map((u) => (
                    <div key={u._id} className="bg-white rounded-[3.5rem] shadow-xl overflow-hidden border border-gray-100 group hover:shadow-2xl transition-all duration-500 relative">
                        <div className={`h-28 ${u.role === 'student' ? 'bg-gradient-to-br from-[#ACE2E1] to-[#41C9E2]' : 'bg-gradient-to-br from-[#008DDA] to-[#41C9E2]'} relative`}>
                            <div className="absolute top-6 right-8">
                                <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${u.isActive
                                    ? 'bg-green-500/20 text-white border-white/30'
                                    : 'bg-red-500/20 text-white border-white/30'
                                    }`}>
                                    {u.isActive ? 'Active Path' : 'Access Restricted'}
                                </div>
                            </div>
                        </div>

                        <div className="px-10 pb-10">
                            <div className="relative -mt-14 mb-6">
                                <div className="w-28 h-28 rounded-[2.5rem] bg-white p-1.5 shadow-2xl overflow-hidden ring-4 ring-white">
                                    {u.image && !u.image.includes('https://') ? (
                                        <img src={`${API_URL}/${u.image}`} alt={u.name} className="w-full h-full object-cover rounded-[2.2rem]" />
                                    ) : (
                                        <div className="w-full h-full bg-gray-50 flex items-center justify-center text-[#ACE2E1] rounded-[2.2rem]">
                                            <UserIcon size={44} />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mb-8">
                                <h3 className="text-2xl font-black text-gray-800 tracking-tight leading-none mb-2">{u.name}</h3>
                                <p className="text-[10px] font-black text-[#41C9E2] uppercase tracking-[0.2em]">{u.role}</p>
                            </div>

                            <div className="space-y-4 mb-10">
                                <div className="flex items-center gap-4 group/item">
                                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover/item:text-[#008DDA] transition-colors">
                                        <Mail size={16} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-600 truncate">{u.email}</p>
                                </div>
                                <div className="flex items-center gap-4 group/item">
                                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover/item:text-[#41C9E2] transition-colors">
                                        <Phone size={16} />
                                    </div>
                                    <p className="text-xs font-bold text-gray-600">{u.phoneNo || '—'}</p>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-6 border-t border-gray-50">
                                <button
                                    onClick={() => handleToggleStatus(u._id)}
                                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${u.isActive
                                        ? 'bg-orange-50 text-orange-500 hover:bg-orange-500 hover:text-white'
                                        : 'bg-green-50 text-green-500 hover:bg-green-500 hover:text-white'
                                        }`}
                                >
                                    <Power size={14} />
                                    {u.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button
                                    onClick={() => handleDelete(u._id)}
                                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-red-50 text-red-300 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredUsers.length === 0 && (
                <div className="text-center py-20 bg-white rounded-[4rem] shadow-xl border border-gray-100">
                    <Users className="mx-auto text-gray-100 mb-6" size={80} />
                    <h3 className="text-3xl font-black text-gray-800 uppercase tracking-tighter mb-2">No Records Found</h3>
                    <p className="text-gray-400 font-medium">Clear your search or adjust the role filters.</p>
                </div>
            )}
        </div>
    );
};

export default StudentManagement;
