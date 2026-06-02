import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const Report = () => {
    const [report, setReport] = useState([]);
    const [grandTotal, setGrandTotal] = useState(0);

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        const res = await axios.get('http://localhost:5000/api/report/employees-on-leave');
        setReport(res.data.report);
        setGrandTotal(res.data.grandTotal);
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Employee Status Report - On Leave</h1>
                
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <p className="text-lg">Total Employees on Leave: <span className="font-bold text-red-600">{grandTotal}</span></p>
                </div>

                {report.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                        No employees currently on leave
                    </div>
                ) : (
                    report.map(dept => (
                        <div key={dept.department} className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h2 className="text-xl font-semibold text-blue-800 mb-4">
                                {dept.department} 
                                <span className="text-sm text-gray-500 ml-2">(Total: {dept.total})</span>
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left">Employee ID</th>
                                            <th className="px-4 py-2 text-left">Full Name</th>
                                            <th className="px-4 py-2 text-left">Email</th>
                                            <th className="px-4 py-2 text-left">Position</th>
                                            <th className="px-4 py-2 text-left">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {dept.employees.map(emp => (
                                            <tr key={emp.EmployeeID} className="border-t hover:bg-gray-50">
                                                <td className="px-4 py-2">{emp.EmployeeID}</td>
                                                <td className="px-4 py-2">{emp.EmpFirstName} {emp.EmpLastName}</td>
                                                <td className="px-4 py-2">{emp.EmpEmail}</td>
                                                <td className="px-4 py-2">{emp.PosName || '-'}</td>
                                                <td className="px-4 py-2">
                                                    <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                                                        {emp.EmpStatus}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Report;