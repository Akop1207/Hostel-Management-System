import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    MessageSquare,
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    ArrowLeft,
    Filter,
    User,
    Mail,
    Send,
    Edit2,
    X,
    ChevronDown,
    ShieldCheck
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Loader from '../Components/Loader';

import { useSocket } from '../Context/SocketContext';

const ManageComplaints = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [filter, setFilter] = useState('all');
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [responseForm, setResponseForm] = useState({
        status: '',
        response: ''
    });

    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL;
    const socket = useSocket();

    const fetchComplaints = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/complaint/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComplaints(res.data.complaints);
        } catch (err) {
            toast.error('Failed to load complaints registry');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    useEffect(() => {
        if (!socket) return;
        socket.on('complaint_update', fetchComplaints);
        return () => socket.off('complaint_update', fetchComplaints);
    }, [socket]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_URL}/complaint/update/${selectedComplaint._id}`, responseForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Resolution updated successfully');
            setSelectedComplaint(null);
            fetchComplaints();
        } catch (err) {
            toast.error('Failed to update resolution');
        } finally {
            setSubmitting(false);
        }
    };

    const openEdit = (complaint) => {
        setSelectedComplaint(complaint);
        setResponseForm({
            status: complaint.status,
            response: complaint.response || ''
        });
    };

    const filteredComplaints = filter === 'all'
        ? complaints
        : complaints.filter(c => c.status === filter);

    const getStatusStyles = (status) => {
        switch (status) {
            case 'resolved': return 'bg-green-500 text-white';
            case 'in-progress': return 'bg-[#008DDA] text-white';
            case 'dismissed': return 'bg-red-500 text-white';
            default: return 'bg-orange-500 text-white';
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
                    <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter">Complaints Registry</h1>
                    <p className="text-gray-400 font-medium">Resolution desk for all student tickets and maintenance requests.</p>
                </div>

                <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                    {['all', 'pending', 'in-progress', 'resolved'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === s ? 'bg-[#008DDA] text-white shadow-lg shadow-[#008DDA]/20' : 'text-gray-400 hover:text-[#41C9E2]'
                                }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {filteredComplaints.length > 0 ? filteredComplaints.map((c) => (
                    <div
                        key={c._id}
                        className="bg-white rounded-[3rem] shadow-xl border border-gray-100 overflow-hidden group hover:shadow-2xl transition-all duration-500"
                    >
                        <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-50">
                            {/* Left: User & Meta */}
                            <div className="md:w-72 p-10 bg-gray-50/30 flex flex-col justify-between">
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-[1.2rem] bg-white shadow-sm border border-gray-100 flex items-center justify-center text-[#008DDA] font-black">
                                            {c.userId?.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-800">{c.userId?.name}</p>
                                            <p className="text-[10px] font-bold text-[#41C9E2] uppercase tracking-widest">{c.category}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-2 text-gray-400">
                                            <Mail size={14} />
                                            <span className="text-[10px] font-bold truncate">{c.userId?.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-400">
                                            <Clock size={14} />
                                            <span className="text-[10px] font-bold">{new Date(c.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${getStatusStyles(c.status)}`}>
                                        {c.status}
                                    </div>
                                </div>
                            </div>

                            {/* Right: Content & Action */}
                            <div className="flex-1 p-10 flex flex-col">
                                <div className="flex justify-between items-start mb-6">
                                    <h2 className="text-2xl font-black text-gray-800 tracking-tight leading-tight">{c.subject}</h2>
                                    <button
                                        onClick={() => openEdit(c)}
                                        className="p-3 text-[#008DDA] hover:bg-[#008DDA]/5 rounded-2xl transition-all active:scale-95"
                                        title="Update Resolution"
                                    >
                                        <Edit2 size={20} />
                                    </button>
                                </div>
                                <div className="bg-gray-50/50 rounded-3xl p-8 mb-8">
                                    <p className="text-gray-600 font-medium leading-relaxed whitespace-pre-wrap italic">
                                        "{c.description}"
                                    </p>
                                </div>

                                {c.response && (
                                    <div className="bg-[#ACE2E1]/20 border-l-4 border-[#ACE2E1] p-6 rounded-r-3xl">
                                        <p className="text-[10px] font-black uppercase text-[#008DDA] tracking-widest mb-2 flex items-center gap-2">
                                            <ShieldCheck size={14} /> Resolved Log
                                        </p>
                                        <p className="text-sm font-bold text-gray-700">
                                            {c.response}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="bg-white rounded-[4rem] shadow-xl p-20 text-center border border-gray-100">
                        <MessageSquare className="mx-auto text-gray-100 mb-8" size={80} />
                        <h3 className="text-3xl font-black text-gray-800 uppercase tracking-tighter mb-4">Registry Clear</h3>
                        <p className="text-gray-400 font-medium max-w-md mx-auto">No complaints found matching this filter. Good job keeping things smooth!</p>
                    </div>
                )}
            </div>

            {/* Modal Overlay */}
            {selectedComplaint && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F7EEDD]/80 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-xl rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden">
                        <div className="bg-[#008DDA] p-10 text-white relative">
                            <h2 className="text-2xl font-black uppercase tracking-tighter">Update Ticket</h2>
                            <p className="text-white/70 font-medium">Resolving #{selectedComplaint._id.slice(-6).toUpperCase()}</p>
                            <button
                                onClick={() => setSelectedComplaint(null)}
                                className="absolute top-10 right-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleUpdate} className="p-10 space-y-8">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Target Status</label>
                                <div className="grid grid-cols-3 gap-4">
                                    {['pending', 'in-progress', 'resolved'].map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => setResponseForm({ ...responseForm, status: s })}
                                            className={`py-4 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${responseForm.status === s
                                                ? 'bg-[#008DDA] border-[#008DDA] text-white'
                                                : 'bg-gray-50 border-gray-100 text-gray-400 hover:bg-gray-100'
                                                }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Resolution Message</label>
                                <textarea
                                    required
                                    rows="4"
                                    value={responseForm.response}
                                    onChange={(e) => setResponseForm({ ...responseForm, response: e.target.value })}
                                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 transition-all resize-none"
                                    placeholder="Explain how the issue was addressed..."
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white py-5 rounded-3xl font-black uppercase tracking-widest text-sm shadow-2xl shadow-[#008DDA]/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {submitting ? 'Updating...' : <><Save className="hidden" /><Send size={20} /> Deploy Resolution</>}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageComplaints;
