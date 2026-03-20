import React, { useState, useEffect, useContext } from 'react';
import Layout from '../components/Layout';
import { AuthContext } from '../context/AuthContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({ present: 0, absent: 0 });
    const [monthlyData, setMonthlyData] = useState([]);
    const [chartView, setChartView] = useState('daily');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [filter, setFilter] = useState({ date: '', status: '' });
    const [filteredRecords, setFilteredRecords] = useState([]);

    useEffect(() => {
        fetchDashboardData();
        handleFilter(); // Initial fetch for history
    }, [chartView]);

    const formatLabel = (label) => {
        if (chartView === 'monthly') {
            const [year, month] = label.split('-');
            const date = new Date(year, month - 1);
            return date.toLocaleString('default', { month: 'short', year: 'numeric' });
        }
        return new Date(label).toLocaleDateString();
    };

    const handleFilter = async () => {
        try {
            const token = localStorage.getItem('token');
            const queryString = new URLSearchParams(filter).toString();
            const res = await fetch(`http://localhost:5000/api/attendance/filter?${queryString}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setFilteredRecords(data);
        } catch (err) {
            console.error('Filter failed', err);
        }
    };

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };

            console.log(`Fetching Teacher Data (${chartView})...`);
            const res = await fetch(`http://localhost:5000/api/attendance/monthly?view=${chartView}`, { headers });
            const data = await res.json();

            if (res.ok) {
                setStats({ 
                    present: data.present || 0, 
                    absent: data.absent || 0 
                });
                const safeData = data.monthlyData || [];
                console.log("Chart Data (Teacher):", safeData);
                setMonthlyData(safeData);
            }
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
            setLoading(false);
        }
    };

    const handleMarkAttendance = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/attendance/mark', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setMessage({ type: 'success', text: data.message });
                fetchDashboardData();
            } else {
                setMessage({ type: 'error', text: data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to mark attendance' });
        }
    };

    const pieData = {
        labels: ['Present', 'Absent'],
        datasets: [{
            data: [stats.present, stats.absent],
            backgroundColor: ['#10B981', '#EF4444'],
            hoverOffset: 4
        }]
    };

    const barData = {
        labels: (monthlyData || []).map(d => formatLabel(d.label)),
        datasets: [{
            label: 'My Presence',
            data: (monthlyData || []).map(d => d.present),
            backgroundColor: '#3B82F6',
        }]
    };

    if (loading) return <Layout><div className="p-8 text-center text-gray-500">Loading Dashboard...</div></Layout>;

    return (
        <Layout>
            <div className="mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Hello, {user.name}</h2>
                    <p className="text-gray-500">Your attendance summary and tracker.</p>
                </div>
                <button
                    onClick={handleMarkAttendance}
                    className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all hover:scale-105 active:scale-95"
                >
                    Mark Attendance Today
                </button>
            </div>

            {message.text && (
                <div className={`mb-6 p-4 rounded-xl flex items-center shadow-sm border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Distribution</h3>
                    <div className="flex-1 flex items-center justify-center">
                        {stats.present + stats.absent > 0 ? (
                            <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                        ) : (
                            <div className="text-gray-400">No Data Available</div>
                        )}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px] flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">Attendance Trend</h3>
                        <select 
                            className="text-sm border rounded-lg px-2 py-1 bg-gray-50 outline-none"
                            value={chartView}
                            onChange={(e) => setChartView(e.target.value)}
                        >
                            <option value="daily">Daily</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                    <div className="flex-1">
                        {(monthlyData || []).length > 0 ? (
                            <Bar data={barData} options={{ maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-400">No Data Available</div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <h3 className="text-lg font-semibold text-gray-800">Attendance History</h3>
                    <div className="flex gap-4">
                        <input
                            type="date"
                            className="px-3 py-2 border rounded-lg text-sm"
                            value={filter.date}
                            onChange={(e) => setFilter({ ...filter, date: e.target.value })}
                        />
                        <select
                            className="px-3 py-2 border rounded-lg text-sm"
                            value={filter.status}
                            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
                        >
                            <option value="">All Status</option>
                            <option value="present">Present</option>
                            <option value="absent">Absent</option>
                        </select>
                        <button
                            onClick={handleFilter}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700"
                        >
                            Filter
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50 text-sm">
                                <th className="p-3 font-semibold text-gray-700">Date</th>
                                <th className="p-3 font-semibold text-gray-700">Time</th>
                                <th className="p-3 font-semibold text-gray-700">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.length > 0 ? (
                                filteredRecords.map((record) => (
                                    <tr key={record.id} className="border-b hover:bg-gray-50 text-sm">
                                        <td className="p-3 text-gray-700">{new Date(record.date).toLocaleDateString()}</td>
                                        <td className="p-3 text-gray-600">{record.time}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${record.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {record.status.toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="p-8 text-center text-gray-500">No history found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default TeacherDashboard;
