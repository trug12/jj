import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Navbar = () => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await axios.post('http://localhost:5000/api/logout');
        navigate('/login');
    };

    return (
        <nav className="bg-gray-800 text-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center py-4">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-xl font-bold">HRMS</h1>
                        <div className="hidden md:flex space-x-4 ml-8">
                            <Link to="/dashboard" className="hover:text-blue-300 transition">Dashboard</Link>
                            <Link to="/employees" className="hover:text-blue-300 transition">Employees</Link>
                            <Link to="/departments" className="hover:text-blue-300 transition">Departments</Link>
                            <Link to="/positions" className="hover:text-blue-300 transition">Positions</Link>
                            <Link to="/report" className="hover:text-blue-300 transition">Report</Link>
                            <Link to="/search" className="hover:text-blue-300 transition">Search</Link>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700 transition"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;