import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const StudentLayout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-[#F7EEDD]">
            <Navbar />
            <main className="flex-1">
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default StudentLayout;
