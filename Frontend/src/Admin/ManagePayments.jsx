import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    CreditCard, ArrowLeft, IndianRupee, CheckCircle2,
    Clock, AlertCircle, TrendingUp, Check, Filter,
    Calendar, MessageSquare, Hourglass, X, Trash2,
    Eye, Search
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../Context/SocketContext';
import Loader from '../Components/Loader';

const ManagePayments = () => {
    const [payments, setPayments] = useState([]);
    const [stats, setStats] = useState({ collected: 0, pending: 0, overdueCount: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');

    const [showExtensionModal, setShowExtensionModal] = useState(null);
    const [extensionData, setExtensionData] = useState({ date: '', message: '' });
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const navigate = useNavigate();
    const API_URL = import.meta.env.VITE_API_URL;
    const socket = useSocket();

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const [paymentsRes, statsRes] = await Promise.all([
                axios.get(`${API_URL}/payment/all`, { headers }),
                axios.get(`${API_URL}/payment/stats`, { headers })
            ]);
            setPayments(paymentsRes.data.payments);
            setStats(statsRes.data);
        } catch (err) {
            toast.error('Failed to load payments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        if (!socket) return;
        socket.on('payment_update', fetchData);
        return () => socket.off('payment_update', fetchData);
    }, [socket]);

    const confirmPayment = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_URL}/payment/confirm/${id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Payment confirmed');
            fetchData();
        } catch (err) {
            toast.error('Confirmation failed');
        }
    };

    const grantExtension = async () => {
        if (!extensionData.date || !extensionData.message.trim()) return toast.error('Fill all details');
        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/payment/grant-extension`, {
                paymentId: showExtensionModal,
                extensionDate: extensionData.date,
                message: extensionData.message
            }, { headers: { Authorization: `Bearer ${token}` } });

            toast.success('Extension granted to student');
            setShowExtensionModal(null);
            setExtensionData({ date: '', message: '' });
            fetchData();
        } catch (err) {
            toast.error('Failed to grant extension');
        } finally {
            setSubmitting(false);
        }
    };

    const cancelAdmission = async (bookingId, studentName) => {
        if (!window.confirm(`Are you sure you want to cancel ${studentName}'s admission? This will free up the bed.`)) return;
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_URL}/booking/status/${bookingId}`, { status: 'cancelled' }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Admission cancelled successfully');
            fetchData();
        } catch (err) {
            toast.error('Failed to cancel admission');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-600';
            case 'pending': return 'bg-orange-100 text-orange-600';
            case 'failed': return 'bg-red-100 text-red-600';
            case 'cancelled': return 'bg-gray-200 text-gray-500';
            case 'refunded': return 'bg-purple-100 text-purple-600';
            default: return 'bg-gray-100 text-gray-400';
        }
    };

    let filteredPayments = payments.filter(p => {
        const matchesStatus = filter === 'all' || p.status === filter;
        const matchesType = typeFilter === 'all' || p.type === typeFilter;
        const matchesSearch = !searchTerm ||
            p.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.student?.email?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesStatus && matchesType && matchesSearch;
    });

    if (loading) return <Loader />;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                    <button onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-400 hover:text-[#008DDA] font-black uppercase text-[10px] tracking-widest mb-4 transition-all group">
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Dashboard
                    </button>
                    <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter">Payment Ledger</h1>
                    <p className="text-gray-400 font-medium">Manage student payments, delay reasons, and extensions.</p>
                </div>
                <div className="w-full md:w-80 group">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search student..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#008DDA] outline-none font-bold text-gray-700 shadow-sm group-hover:shadow-md transition-all"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-[#008DDA] transition-colors" size={18} />
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-6">
                    <div className="bg-green-100 text-green-500 p-4 rounded-[1.5rem]">
                        <CheckCircle2 size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Collected</p>
                        <h3 className="text-3xl font-black text-gray-800">₹{stats.collected.toLocaleString()}</h3>
                    </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-6">
                    <div className="bg-orange-100 text-orange-500 p-4 rounded-[1.5rem]">
                        <Clock size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Total Pending</p>
                        <h3 className="text-3xl font-black text-gray-800">₹{stats.pending.toLocaleString()}</h3>
                    </div>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex items-center gap-6">
                    <div className="bg-red-100 text-red-500 p-4 rounded-[1.5rem]">
                        <AlertCircle size={32} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Overdue Count</p>
                        <h3 className="text-3xl font-black text-gray-800">{stats.overdueCount}</h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {['all', 'pending', 'completed', 'failed', 'cancelled', 'refunded'].map((s) => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === s ? 'bg-[#008DDA] text-white shadow-lg shadow-[#008DDA]/20' : 'text-gray-400 hover:text-[#41C9E2]'
                                }`}>
                            {s}
                        </button>
                    ))}
                </div>
                <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {['all', 'deposit', 'rent'].map((s) => (
                        <button key={s} onClick={() => setTypeFilter(s)}
                            className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${typeFilter === s ? 'bg-[#41C9E2] text-white shadow-lg' : 'text-gray-400 hover:text-[#008DDA]'
                                }`}>
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Payments List */}
            <div className="space-y-6">
                {filteredPayments.map((p) => {
                    const now = new Date();
                    const dueDate = new Date(p.dueDate);
                    const isOverdue = p.status === 'pending' && dueDate < now && (!p.extensionDate || new Date(p.extensionDate) < now);
                    // Check if 1 day passed after due date
                    const oneDayAfterDue = new Date(p.dueDate);
                    oneDayAfterDue.setDate(oneDayAfterDue.getDate() + 1);
                    const isSeverelyOverdue = isOverdue && now > oneDayAfterDue;
                    const extensionActive = p.extensionDate && new Date(p.extensionDate) > now;

                    return (
                        <div key={p._id} className={`bg-white rounded-[2.5rem] shadow-xl border p-8 transition-all hover:translate-y-[-2px] ${isOverdue ? 'border-red-100 bg-red-50/10' : 'border-gray-50'
                            }`}>
                            <div className="flex flex-col lg:flex-row gap-8">
                                {/* Student Profile */}
                                <div className="flex items-center gap-5 lg:w-1/4">
                                    <div className="w-14 h-14 bg-[#F7EEDD] rounded-2xl flex items-center justify-center text-[#008DDA] font-black uppercase text-xl shrink-0">
                                        {p.student?.name?.charAt(0)}
                                    </div>
                                    <div className="overflow-hidden">
                                        <h3 className="font-black text-gray-800 uppercase tracking-tighter truncate leading-none mb-1">{p.student?.name}</h3>
                                        <p className="text-[10px] text-gray-400 font-bold truncate tracking-widest">{p.student?.email}</p>
                                        <p className="text-[10px] text-gray-400 font-bold">{p.student?.phoneNo}</p>
                                    </div>
                                </div>

                                {/* Payment Details */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1">
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Fee Type</p>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-[#ACE2E1] text-[#008DDA] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                                                {p.type}
                                            </span>
                                            <span className="text-[10px] font-bold text-gray-500 uppercase">{p.forMonth}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Due Date</p>
                                        <p className={`text-sm font-black ${isOverdue ? 'text-red-500' : 'text-gray-700'}`}>
                                            {dueDate.toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Amount</p>
                                        <p className="text-xl font-black text-gray-800 tracking-tighter">₹{p.amount.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Status</p>
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusColor(p.status)}`}>
                                            {isOverdue ? 'Overdue' : p.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap lg:flex-row gap-3 items-center justify-end lg:w-1/4">
                                    {p.status === 'pending' && (p.method === 'cod' || p.method === 'cash') && (
                                        <button onClick={() => confirmPayment(p._id)}
                                            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-lg shadow-green-500/20 active:scale-95">
                                            <Check size={16} /> Confirm
                                        </button>
                                    )}

                                    {isOverdue && !extensionActive && (
                                        <button onClick={() => setShowExtensionModal(p._id)}
                                            className="bg-[#008DDA] hover:bg-[#41C9E2] text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-lg shadow-[#008DDA]/20 active:scale-95">
                                            <Calendar size={16} /> Extension
                                        </button>
                                    )}

                                    {isSeverelyOverdue && (
                                        <button onClick={() => cancelAdmission(p.booking?._id, p.student?.name)}
                                            className="bg-red-50 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 border border-red-100 active:scale-95">
                                            <Trash2 size={16} /> Cancel Admission
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Delay Reason & Extension Status */}
                            {(p.delayReason || p.extensionDate) && (
                                <div className="mt-8 pt-8 border-t border-gray-50 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {p.delayReason && (
                                        <div className="bg-[#F7EEDD]/50 p-6 rounded-[2rem] border border-[#F7EEDD]">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#008DDA] mb-3 flex items-center gap-2">
                                                <MessageSquare size={14} /> Student's Delay Reason
                                            </h4>
                                            <p className="text-gray-700 font-bold italic">"{p.delayReason}"</p>
                                        </div>
                                    )}
                                    {p.extensionDate && (
                                        <div className={`p-6 rounded-[2rem] border transition-all ${extensionActive ? 'bg-blue-50 border-blue-100' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-3 flex items-center gap-2">
                                                <Hourglass size={14} /> {extensionActive ? 'Active Extension' : 'Expired Extension'}
                                            </h4>
                                            <p className="text-xs font-black text-gray-800 mb-1 leading-none uppercase tracking-widest">
                                                Valid until: {new Date(p.extensionDate).toLocaleDateString()}
                                            </p>
                                            <p className="text-sm font-bold text-gray-500 italic">"{p.extensionMessage}"</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {filteredPayments.length === 0 && (
                <div className="bg-white rounded-[3rem] shadow-xl border border-gray-100 p-20 text-center">
                    <CreditCard className="mx-auto text-gray-200 mb-6" size={80} />
                    <h2 className="text-3xl font-black text-gray-800 uppercase tracking-tighter mb-2">No Records Found</h2>
                    <p className="text-gray-400 font-medium">No payments matching your current filters were found in the registry.</p>
                </div>
            )}

            {/* Extension Modal */}
            {showExtensionModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[3rem] w-full max-w-lg p-10 shadow-2xl animate-in fade-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tighter">Grant Extension</h2>
                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Postpone payment due date</p>
                            </div>
                            <button onClick={() => setShowExtensionModal(null)} className="p-3 hover:bg-gray-100 rounded-2xl transition-colors text-gray-400">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Extending Until *</label>
                                <input
                                    type="date"
                                    min={new Date().toISOString().split('T')[0]}
                                    value={extensionData.date}
                                    onChange={(e) => setExtensionData({ ...extensionData, date: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-[#008DDA] outline-none font-bold text-gray-700"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Warden's Message *</label>
                                <textarea
                                    placeholder="Explain why extension is granted or any warning message..."
                                    value={extensionData.message}
                                    onChange={(e) => setExtensionData({ ...extensionData, message: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 h-32 focus:ring-2 focus:ring-[#008DDA] outline-none font-bold text-gray-700 resize-none"
                                />
                            </div>
                        </div>

                        <div className="flex gap-4 mt-10">
                            <button onClick={() => setShowExtensionModal(null)}
                                className="flex-1 py-5 font-black uppercase tracking-widest text-[10px] text-gray-400 hover:text-gray-600">
                                Dismiss
                            </button>
                            <button onClick={grantExtension} disabled={submitting}
                                className="flex-[2] bg-[#008DDA] hover:bg-[#41C9E2] text-white font-black py-5 rounded-3xl transition-all shadow-xl shadow-[#008DDA]/20 uppercase tracking-widest text-[11px] flex items-center justify-center gap-2">
                                {submitting ? 'Processing...' : <><Hourglass size={18} /> Grant Extension</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagePayments;
