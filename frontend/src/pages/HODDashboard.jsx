import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Users, CheckCircle, XCircle } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const HODDashboard = () => {
    const [stats, setStats] = useState({ present: 0, absent: 0 });
    const [monthlyData, setMonthlyData] = useState([]);
    const [chartView, setChartView] = useState('daily'); // 'daily' or 'monthly'
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, [chartView]);

    const formatLabel = (label) => {
        if (chartView === 'monthly') {
            const [year, month] = label.split('-');
            const date = new Date(year, month - 1);
            return date.toLocaleString('default', { month: 'short', year: 'numeric' });
        }
        return new Date(label).toLocaleDateString();
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setSearching(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/attendance/search?search=${searchQuery}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setSearchResults(data);
        } catch (err) {
            console.error('Search failed', err);
        }
        setSearching(false);
    };

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };

            console.log(`Fetching HOD Data (${chartView})...`);
            const res = await fetch(`http://localhost:5000/api/attendance/monthly?view=${chartView}`, { headers });
            const data = await res.json();

            if (res.ok) {
                setStats({ 
                    present: data.present || 0, 
                    absent: data.absent || 0 
                });
                const safeData = data.monthlyData || [];
                console.log("Chart Data (HOD):", safeData);
                setMonthlyData(safeData);
            }
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
            setLoading(false);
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
            label: 'Total Present',
            data: (monthlyData || []).map(d => d.present),
            backgroundColor: '#3B82F6',
        }]
    };

    if (loading) return <Layout><div className="p-8 text-center text-gray-500">Loading Dashboard...</div></Layout>;

    return (
        <Layout>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">System Activity</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.present + stats.absent} Records</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Overall Present</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.present}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                        <XCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Overall Absent</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.absent}</p>
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8 mt-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Teacher Attendance Search</h3>
                <form onSubmit={handleSearch} className="flex gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search by teacher name or email..."
                        className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={searching}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {searching ? 'Searching...' : 'Search'}
                    </button>
                </form>

                <div className="overflow-x-auto">
                    {searchResults.length > 0 ? (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b bg-gray-50">
                                    <th className="p-3 font-semibold text-gray-700">Name</th>
                                    <th className="p-3 font-semibold text-gray-700">Email</th>
                                    <th className="p-3 font-semibold text-gray-700">Date</th>
                                    <th className="p-3 font-semibold text-gray-700">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {searchResults.map((record) => (
                                    <tr key={record.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 text-gray-700">{record.teacher_name}</td>
                                        <td className="p-3 text-gray-600 font-mono text-sm">{record.email}</td>
                                        <td className="p-3 text-gray-600">{new Date(record.date).toLocaleDateString()}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${record.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {record.status.toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        searchQuery && !searching && <p className="text-center text-gray-500 py-4">No results found for "{searchQuery}"</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Present vs Absent</h3>
                    <div className="flex-1 flex items-center justify-center">
                        {stats.present + stats.absent > 0 ? (
                            <Pie data={pieData} options={{ maintainAspectRatio: false }} />
                        ) : (
                            <div className="flex flex-col items-center justify-center text-gray-400">
                                <p className="mt-2">No Data Available for Pie Chart</p>
                            </div>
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
                            <Bar data={barData} options={{ maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }} />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <p className="mt-2">No Data Available for Bar Chart</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">System Management</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <button onClick={() => window.location.href='/teachers'} className="p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors text-left">
                        <p className="font-medium text-gray-700">Manage Teachers</p>
                        <p className="text-sm text-gray-500 mt-1">Review registrations</p>
                    </button>
                    <button onClick={() => window.location.href='/reports'} className="p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors text-left">
                        <p className="font-medium text-gray-700">Detailed Reports</p>
                        <p className="text-sm text-gray-500 mt-1">Full history with filters</p>
                    </button>
                     <button onClick={() => window.location.href='/settings'} className="p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors text-left">
                        <p className="font-medium text-gray-700">Settings</p>
                        <p className="text-sm text-gray-500 mt-1">Configure thresholds</p>
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default HODDashboard;
