import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Plus,
    Trash2,
    Calendar,
    Clock,
    AlertCircle,
    Megaphone,
    Save,
    X,
    LayoutDashboard,
    ArrowLeft
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Loader from '../Components/Loader';

import { useSocket } from '../Context/SocketContext';

const ManageNotices = () => {
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL;
    const socket = useSocket();

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        isLifetime: false,
        startTime: '',
        endTime: '',
        priority: 'medium'
    });

    const fetchNotices = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/notice/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotices(res.data.notices);
        } catch (err) {
            toast.error('Failed to load notices');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, []);

    useEffect(() => {
        if (!socket) return;
        socket.on('notice_update', fetchNotices);
        return () => socket.off('notice_update', fetchNotices);
    }, [socket]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/notice/create`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Notice published!');
            setShowForm(false);
            setFormData({
                title: '',
                content: '',
                isLifetime: false,
                startTime: '',
                endTime: '',
                priority: 'medium'
            });
            fetchNotices();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create notice');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this notice?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/notice/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Notice deleted');
            fetchNotices();
        } catch (err) {
            toast.error('Failed to delete notice');
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-500 hover:text-[#008DDA] font-black uppercase text-[10px] tracking-widest mb-4 transition-all group"
                    >
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                    </button>
                    <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter">Notice Management</h1>
                    <p className="text-gray-400 font-medium">Create and manage systemic announcements for students.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl ${showForm ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' : 'bg-[#008DDA] text-white hover:bg-[#41C9E2] shadow-[#008DDA]/20'
                        }`}
                >
                    {showForm ? <><X size={18} /> Cancel</> : <><Plus size={18} /> New Notice</>}
                </button>
            </div>

            {showForm && (
                <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 mb-12 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="bg-[#41C9E2] p-8 text-white flex items-center gap-4">
                        <Megaphone size={32} />
                        <div>
                            <h2 className="text-xl font-black uppercase tracking-tighter">Compose New Notice</h2>
                            <p className="text-white/70 text-sm font-medium">Broadcast information to the entire hostel registry.</p>
                        </div>
                    </div>
                    <form onSubmit={handleSubmit} className="p-10 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Notice Title</label>
                                <input
                                    required
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 transition-all"
                                    placeholder="e.g. Maintenance and Cleaning Schedule"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Announcement Content</label>
                                <textarea
                                    required
                                    rows="4"
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-medium text-gray-600 transition-all resize-none"
                                    placeholder="Write the details here..."
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Priority Level</label>
                                <select
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 transition-all appearance-none"
                                >
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                    <option value="urgent">Urgent Announcement</option>
                                </select>
                            </div>
                            <div className="flex items-end pb-1">
                                <label className="flex items-center gap-3 cursor-pointer group bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 w-full hover:bg-gray-100 transition-all">
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.isLifetime ? 'bg-[#008DDA] border-[#008DDA] text-white' : 'border-gray-300 bg-white'
                                        }`}>
                                        {formData.isLifetime && <Plus size={14} className="rotate-45" />}
                                    </div>
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        checked={formData.isLifetime}
                                        onChange={(e) => setFormData({ ...formData, isLifetime: e.target.checked })}
                                    />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">Lifetime Notice (Permanent)</span>
                                </label>
                            </div>

                            {!formData.isLifetime && (
                                <>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Start Broadcoast</label>
                                        <input
                                            required
                                            type="datetime-local"
                                            value={formData.startTime}
                                            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">End Broadcast</label>
                                        <input
                                            required
                                            type="datetime-local"
                                            value={formData.endTime}
                                            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 transition-all"
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white py-5 rounded-3xl font-black uppercase tracking-widest text-sm shadow-2xl shadow-[#008DDA]/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {submitting ? 'Publishing...' : <><Save size={20} /> Deploy Notice</>}
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-[3rem] shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-black uppercase tracking-widest text-xs text-gray-400">Archived & Active Notices</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Notice Info</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Priority</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Duration</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400">Author</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Settings</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {notices.map((notice) => (
                                <tr key={notice._id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-10 py-6">
                                        <p className="font-bold text-gray-800 line-clamp-1">{notice.title}</p>
                                        <p className="text-[10px] text-gray-400 font-medium">Ref: {notice._id.slice(-8).toUpperCase()}</p>
                                    </td>
                                    <td className="px-10 py-6">
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${notice.priority === 'urgent' ? 'bg-red-50 text-red-500' :
                                            notice.priority === 'high' ? 'bg-orange-50 text-orange-500' :
                                                'bg-blue-50 text-[#008DDA]'
                                            }`}>
                                            {notice.priority}
                                        </span>
                                    </td>
                                    <td className="px-10 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-gray-600">
                                                {notice.isLifetime ? 'LIFETIME' : `${new Date(notice.startTime).toLocaleDateString()} - ${new Date(notice.endTime).toLocaleDateString()}`}
                                            </span>
                                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Broadcast Span</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-xl bg-[#F7EEDD] flex items-center justify-center text-[#008DDA] font-black text-[10px]">
                                                {notice.createdBy?.name.charAt(0)}
                                            </div>
                                            <span className="text-xs font-bold text-gray-600">{notice.createdBy?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-6 text-right">
                                        <button
                                            onClick={() => handleDelete(notice._id)}
                                            className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {notices.length === 0 && (
                    <div className="p-20 text-center">
                        <Megaphone className="mx-auto text-gray-100 mb-6" size={64} />
                        <h4 className="text-xl font-black text-gray-800 uppercase tracking-tighter">Database Empty</h4>
                        <p className="text-gray-400 font-medium mt-1">No notices have been registered yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageNotices;
