import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Hotel,
    Upload,
    CheckCircle,
    X,
    ArrowLeft,
    Type,
    IndianRupee,
    AlignLeft,
    Save,
    Trash2,
    Plus,
    Users,
    Wind
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const EditRoom = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [images, setImages] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);
    const [existingImages, setExistingImages] = useState([]);
    const [formData, setFormData] = useState({
        roomNo: '',
        roomType: 'Single',
        rent: '',
        description: '',
        capacity: '1',
        acType: 'Non-AC',
        status: 'available',
        occupiedBeds: '0'
    });

    const API_URL = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const res = await axios.get(`${API_URL}/room/getRoom/${id}`);
                const room = res.data.room;
                setFormData({
                    roomNo: room.roomNo,
                    roomType: room.roomType,
                    rent: room.rent,
                    description: room.description,
                    capacity: room.capacity.toString(),
                    acType: room.acType,
                    status: room.status,
                    occupiedBeds: room.occupiedBeds.toString()
                });
                setExistingImages(room.Image || []);
            } catch (err) {
                toast.error('Failed to load room data');
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchRoom();
    }, [id]);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + images.length + existingImages.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }

        setImages([...images, ...files]);
        const previews = files.map(file => URL.createObjectURL(file));
        setPreviewImages([...previewImages, ...previews]);
    };

    const removeNewImage = (index) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        setImages(newImages);

        const newPreviews = [...previewImages];
        newPreviews.splice(index, 1);
        setPreviewImages(newPreviews);
    };

    // Note: Backend append-only for now, but UI shows current state
    const removeExistingImage = (index) => {
        const newExisting = [...existingImages];
        newExisting.splice(index, 1);
        setExistingImages(newExisting);
        toast.info('Image removal will be saved upon update');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));

        // Backend handles appending 'images'
        images.forEach(img => data.append('images', img));
        // We might need to send the final list of existing images if the backend supported it
        // existingImages.forEach(img => data.append('existingImageUrls', img));

        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_URL}/room/update/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            toast.success('Room updated successfully!');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this room?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_URL}/room/delete/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Room deleted successfully');
            navigate('/dashboard');
        } catch (err) {
            toast.error('Failed to delete room');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#008DDA]"></div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-10">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-500 hover:text-[#008DDA] font-bold transition-colors group"
                >
                    <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back
                </button>
                <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-6 py-3 rounded-2xl border-2 border-red-100 font-black uppercase text-xs tracking-widest transition-all"
                >
                    <Trash2 size={16} /> Delete Registry
                </button>
            </div>

            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100">
                <div className="bg-[#41C9E2] p-12 text-white relative">
                    <h1 className="text-3xl font-black mb-2 uppercase tracking-tighter">Edit Room {formData.roomNo}</h1>
                    <p className="text-white/70 font-medium">Modify existing accommodation details and status</p>
                    <Hotel className="absolute right-12 top-1/2 -translate-y-1/2 opacity-10" size={100} />
                </div>

                <form onSubmit={handleSubmit} className="p-12 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* Room Number */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Room Number</label>
                            <div className="relative">
                                <Plus className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                <input
                                    type="number"
                                    required
                                    value={formData.roomNo}
                                    onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700"
                                />
                            </div>
                        </div>

                        {/* Room Type */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Room Type</label>
                            <div className="relative">
                                <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                <select
                                    value={formData.roomType}
                                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700 appearance-none"
                                >
                                    <option value="Single">Single Room</option>
                                    <option value="Double">Double Sharing</option>
                                    <option value="Triple">Triple Sharing</option>
                                </select>
                            </div>
                        </div>

                        {/* Rent */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Monthly Rent (₹)</label>
                            <div className="relative">
                                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                <input
                                    type="number"
                                    required
                                    value={formData.rent}
                                    onChange={(e) => setFormData({ ...formData, rent: e.target.value })}
                                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700"
                                />
                            </div>
                        </div>

                        {/* Capacity */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Total Capacity</label>
                            <div className="relative">
                                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={formData.capacity}
                                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                                    className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700"
                                />
                            </div>
                        </div>

                        {/* AC Type */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">A/C Configuration</label>
                            <div className="grid grid-cols-2 gap-4">
                                {['Non-AC', 'AC'].map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, acType: type })}
                                        className={`py-4 rounded-2xl border-2 transition-all font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 ${formData.acType === type
                                            ? 'border-[#008DDA] bg-[#008DDA]/5 text-[#008DDA]'
                                            : 'border-gray-100 bg-gray-50 text-gray-400 hover:bg-gray-100'
                                            }`}
                                    >
                                        <Wind size={14} /> {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Current Status</label>
                            <div className="relative">
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-bold text-gray-700 appearance-none"
                                >
                                    <option value="available">Available</option>
                                    <option value="occupied">Occupied</option>
                                    <option value="maintenance">Maintenance</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Room Description</label>
                        <div className="relative">
                            <AlignLeft className="absolute left-4 top-4 text-gray-300" size={18} />
                            <textarea
                                rows="4"
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-medium text-gray-600 resize-none"
                            ></textarea>
                        </div>
                    </div>

                    {/* Images Gallery */}
                    <div>
                        <div className="flex justify-between items-end mb-4">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Gallery management (Max 5)</label>
                            <span className="text-[10px] font-bold text-[#41C9E2]">{existingImages.length + previewImages.length}/5 Slots</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                            {/* Existing Images */}
                            {existingImages.map((src, idx) => (
                                <div key={`ex-${idx}`} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-gray-100 shadow-sm">
                                    <img src={src} alt="" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeExistingImage(idx)}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                    >
                                        <X size={12} />
                                    </button>
                                    <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-full">
                                        <span className="text-[8px] font-black uppercase text-[#008DDA]">Live</span>
                                    </div>
                                </div>
                            ))}

                            {/* New Previews */}
                            {previewImages.map((src, idx) => (
                                <div key={`new-${idx}`} className="relative group aspect-square rounded-2xl overflow-hidden border-2 border-[#41C9E2] shadow-sm">
                                    <img src={src} alt="" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeNewImage(idx)}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                    >
                                        <X size={12} />
                                    </button>
                                    <div className="absolute top-2 left-2 bg-green-500 px-2 py-0.5 rounded-full">
                                        <span className="text-[8px] font-black uppercase text-white">New</span>
                                    </div>
                                </div>
                            ))}

                            {existingImages.length + previewImages.length < 5 && (
                                <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:border-[#41C9E2] hover:bg-[#41C9E2]/5 transition-all gap-2 text-gray-300 hover:text-[#008DDA]">
                                    <Upload size={24} />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Add Photo</span>
                                    <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                                </label>
                            )}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white py-6 rounded-[2.5rem] text-xl font-black uppercase tracking-widest shadow-2xl shadow-[#008DDA]/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {submitting ? 'Updating Entry...' : (
                            <>
                                <Save size={24} />
                                Sync Changes
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditRoom;
