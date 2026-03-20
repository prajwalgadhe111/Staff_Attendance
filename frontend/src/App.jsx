import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import HODDashboard from './pages/HODDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import ManageTeachers from './pages/ManageTeachers';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

const DashboardRouter = () => {
    const { user } = useContext(AuthContext);

    if (!user) return <Navigate to="/login" />;

    return user.role === 'hod' ? <HODDashboard /> : <TeacherDashboard />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    
                    <Route path="/" element={<PrivateRoute><DashboardRouter /></PrivateRoute>} />
                    <Route path="/attendance" element={<PrivateRoute><TeacherDashboard /></PrivateRoute>} />
                    
                    <Route path="/teachers" element={<PrivateRoute roleRequired="hod"><ManageTeachers /></PrivateRoute>} />
                    <Route path="/reports" element={<PrivateRoute roleRequired="hod"><Reports /></PrivateRoute>} />
                    <Route path="/settings" element={<PrivateRoute roleRequired="hod"><Settings /></PrivateRoute>} />
                    
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
