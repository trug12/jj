import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const Dashboard = () => {
    const [stats, setStats] = useState({ employees: 0, departments: 0, positions: 0 });
    const [recentEmployees, setRecentEmployees] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [empRes, deptRes, posRes] = await Promise.all([
                axios.get('http://localhost:5000/api/employees'),
                axios.get('http://localhost:5000/api/departments'),
                axios.get('http://localhost:5000/api/positions')
            ]);
            setStats({
                employees: empRes.data.length,
                departments: deptRes.data.length,
                positions: posRes.data.length
            });
            setRecentEmployees(empRes.data.slice(-5).reverse());
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                        <h3 className="text-gray-500 text-sm">Total Employees</h3>
                        <p className="text-4xl font-bold text-blue-600">{stats.employees}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                        <h3 className="text-gray-500 text-sm">Departments</h3>
                        <p className="text-4xl font-bold text-green-600">{stats.departments}</p>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
                        <h3 className="text-gray-500 text-sm">Positions</h3>
                        <p className="text-4xl font-bold text-purple-600">{stats.positions}</p>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold mb-4">Recent Employees</h2>
                    {recentEmployees.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Name</th>
                                        <th className="px-4 py-2 text-left">Email</th>
                                        <th className="px-4 py-2 text-left">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentEmployees.map(emp => (
                                        <tr key={emp.EmployeeID} className="border-t hover:bg-gray-50">
                                            <td className="px-4 py-2">{emp.EmpFirstName} {emp.EmpLastName}</td>
                                            <td className="px-4 py-2">{emp.EmpEmail}</td>
                                            <td className="px-4 py-2">
                                                <span className={`px-2 py-1 rounded-full text-xs ${
                                                    emp.EmpStatus === 'on leave' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                                                }`}>
                                                    {emp.EmpStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500">No employees found</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;