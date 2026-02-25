import React from 'react';
import AdminNavbar from './AdminNavbar';
import AdminFooter from './AdminFooter';

const AdminLayout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-[#F7EEDD]/50">
            <AdminNavbar />
            <main className="flex-1">
                {children}
            </main>
            <AdminFooter />
        </div>
    );
};

export default AdminLayout;
