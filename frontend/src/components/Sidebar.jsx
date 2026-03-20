import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, Users, Calendar, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="w-64 bg-gray-900 text-white min-h-screen p-4 flex flex-col">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-blue-400">Attendance System</h2>
                <p className="text-sm text-gray-400 mt-1">{user?.name} ({user?.role})</p>
            </div>

            <nav className="flex-1 space-y-2">
                <Link to="/" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </Link>

                {user?.role === 'hod' ? (
                    <>
                        <Link to="/teachers" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                            <Users size={20} />
                            <span>Manage Teachers</span>
                        </Link>
                        <Link to="/reports" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                            <Calendar size={20} />
                            <span>Reports</span>
                        </Link>
                        <Link to="/settings" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                            <Settings size={20} />
                            <span>Settings</span>
                        </Link>
                    </>
                ) : (
                    <Link to="/attendance" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors">
                        <Calendar size={20} />
                        <span>My Attendance</span>
                    </Link>
                )}
            </nav>

            <button 
                onClick={handleLogout}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-red-600/20 text-red-400 transition-colors mt-auto w-full"
            >
                <LogOut size={20} />
                <span>Logout</span>
            </button>
        </div>
    );
};

export default Sidebar;
