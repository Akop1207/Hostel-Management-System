import React from 'react';
import { ShieldCheck, ExternalLink, HelpCircle, FileText } from 'lucide-react';

const AdminFooter = () => {
    return (
        <footer className="bg-gray-50/50 border-t border-gray-100 py-12 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                    {/* Left: System Info */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={20} className="text-[#008DDA]" />
                            <span className="text-xs font-black uppercase tracking-widest text-gray-800">Hostel Hub Management System</span>
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            Staff Environment • v1.0.4-Stable • {new Date().getFullYear()}
                        </p>
                    </div>

                    {/* Right: Quick Staff Links */}
                    <div className="flex flex-wrap gap-8">
                        <div className="flex flex-col gap-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-300">Staff Resources</span>
                            <div className="flex gap-6">
                                <a href="#" className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#008DDA] transition-colors">
                                    <FileText size={14} /> Documentation
                                </a>
                                <a href="#" className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#008DDA] transition-colors">
                                    <HelpCircle size={14} /> Support Desk
                                </a>
                                <a href="#" className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#008DDA] transition-colors">
                                    <ExternalLink size={14} /> Portal
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Bar */}
                <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex gap-1.5 items-center bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-[9px] font-black uppercase text-green-600">All Systems Operational</span>
                        </div>
                        <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Data encrypted (AES-256)</span>
                    </div>

                    <div className="text-[9px] font-black uppercase text-gray-300 tracking-[0.2em]">
                        Developed with precision by Google DeepMind
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default AdminFooter;
