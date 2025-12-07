import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
    //   const token = localStorage.getItem('token');

    //   if (!token) {
    //     return <Navigate to="/" replace />;
    //   }

    return (
        <div className="flex h-screen bg-background text-text overflow-hidden font-sans">
            <Sidebar />
            <main className="flex-1 overflow-auto p-8 relative">
                <div className="absolute inset-0 bg-slate-900/50 pointer-events-none" />
                <div className="relative z-10 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
