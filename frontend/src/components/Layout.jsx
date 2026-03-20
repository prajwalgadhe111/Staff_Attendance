import React from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children }) => {
    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            <Sidebar />
            <div className="flex-1 overflow-auto">
                <header className="bg-white shadow-sm border-b px-8 py-4">
                    <h1 className="text-xl font-semibold text-gray-800">Welcome Back</h1>
                </header>
                <main className="p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
