import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    Plus,
    Users,
    Wind
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const CreateRoom = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);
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

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + images.length > 5) {
            toast.error('Maximum 5 images allowed');
            return;
        }

        setImages([...images, ...files]);

        const previews = files.map(file => URL.createObjectURL(file));
        setPreviewImages([...previewImages, ...previews]);
    };

    const removeImage = (index) => {
        const newImages = [...images];
        newImages.splice(index, 1);
        setImages(newImages);

        const newPreviews = [...previewImages];
        newPreviews.splice(index, 1);
        setPreviewImages(newPreviews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (images.length === 0) {
            return toast.error('Please upload at least one image');
        }

        setLoading(true);

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        images.forEach(img => data.append('images', img));

        try {
            const token = localStorage.getItem('token');
            await axios.post(`${API_URL}/room/create`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            toast.success('Room created successfully!');
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || 'Failed to create room');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-gray-500 hover:text-[#008DDA] font-bold mb-8 transition-colors group"
            >
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
            </button>

            <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100">
                <div className="bg-[#008DDA] p-12 text-white relative">
                    <h1 className="text-3xl font-black mb-2 uppercase tracking-tighter">Create New Room</h1>
                    <p className="text-white/70 font-medium">Add a new accommodation option to your hostel registry</p>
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
                                    placeholder="e.g. 101"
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
                                    placeholder="5000"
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

                        {/* Initial Status */}
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Initial Status</label>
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
                                placeholder="Details about ventilation, furniture, balcony, etc."
                                className="w-full pl-12 pr-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] border-transparent outline-none transition-all font-medium text-gray-600 resize-none"
                            ></textarea>
                        </div>
                    </div>

                    {/* Images */}
                    <div>
                        <div className="flex justify-between items-end mb-4">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Gallery Upload (Max 5)</label>
                            <span className="text-[10px] font-bold text-[#41C9E2]">{previewImages.length}/5 Images</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                            {previewImages.map((src, idx) => (
                                <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border-2 border-gray-100 shadow-sm group">
                                    <img src={src} alt="" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                    >
                                        <X size={12} />
                                    </button>
                                </div>
                            ))}
                            {previewImages.length < 5 && (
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
                        disabled={loading}
                        className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white py-6 rounded-[2.5rem] text-xl font-black uppercase tracking-widest shadow-2xl shadow-[#008DDA]/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
                    >
                        {loading ? 'Creating Entry...' : (
                            <>
                                <CheckCircle size={24} />
                                Publish Room
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateRoom;
