import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [positions, setPositions] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        EmpFirstName: '', EmpLastName: '', EmpGender: 'Male', EmpDateOfBirth: '',
        EmpEmail: '', EmpTelephone: '', EmpAddress: '', EmpHireDate: '',
        EmpStatus: 'on leave', DepartmentID: '', PositionID: '', UserName: '', Password: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    // Search effect - filters employees when search term changes
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredEmployees(employees);
        } else {
            const filtered = employees.filter(emp => 
                emp.EmpFirstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.EmpLastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.EmpEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.DepartName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.PosName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                `${emp.EmpFirstName} ${emp.EmpLastName}`.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredEmployees(filtered);
        }
    }, [searchTerm, employees]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [empRes, deptRes, posRes] = await Promise.all([
                axios.get('http://localhost:5000/api/employees'),
                axios.get('http://localhost:5000/api/departments'),
                axios.get('http://localhost:5000/api/positions')
            ]);
            setEmployees(empRes.data);
            setFilteredEmployees(empRes.data);
            setDepartments(deptRes.data);
            setPositions(posRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Error fetching data. Please make sure the backend server is running.');
        } finally {
            setLoading(false);
        }
    };

    // API search function (calls backend)
    const handleApiSearch = async (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        
        if (term.trim() === '') {
            fetchData();
        } else {
            try {
                const res = await axios.get(`http://localhost:5000/api/employees/search?q=${term}`);
                setFilteredEmployees(res.data);
            } catch (error) {
                console.error('Search error:', error);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingEmployee) {
                await axios.put(`http://localhost:5000/api/employees/${editingEmployee.EmployeeID}`, formData);
                alert('Employee updated successfully!');
            } else {
                await axios.post('http://localhost:5000/api/employees', formData);
                alert('Employee added successfully!');
            }
            fetchData();
            setShowModal(false);
            resetForm();
        } catch (error) {
            alert(error.response?.data?.error || 'Operation failed');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await axios.delete(`http://localhost:5000/api/employees/${id}`);
                alert('Employee deleted successfully!');
                fetchData();
            } catch (error) {
                alert('Error deleting employee');
            }
        }
    };

    const handleEdit = (employee) => {
        setEditingEmployee(employee);
        setFormData({
            EmpFirstName: employee.EmpFirstName || '',
            EmpLastName: employee.EmpLastName || '',
            EmpGender: employee.EmpGender || 'Male',
            EmpDateOfBirth: employee.EmpDateOfBirth ? employee.EmpDateOfBirth.split('T')[0] : '',
            EmpEmail: employee.EmpEmail || '',
            EmpTelephone: employee.EmpTelephone || '',
            EmpAddress: employee.EmpAddress || '',
            EmpHireDate: employee.EmpHireDate ? employee.EmpHireDate.split('T')[0] : '',
            EmpStatus: employee.EmpStatus || 'on leave',
            DepartmentID: employee.DepartmentID || '',
            PositionID: employee.PositionID || '',
            UserName: '',
            Password: ''
        });
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({
            EmpFirstName: '', EmpLastName: '', EmpGender: 'Male', EmpDateOfBirth: '',
            EmpEmail: '', EmpTelephone: '', EmpAddress: '', EmpHireDate: '',
            EmpStatus: 'on leave', DepartmentID: '', PositionID: '', UserName: '', Password: ''
        });
        setEditingEmployee(null);
    };

    const clearSearch = () => {
        setSearchTerm('');
        fetchData();
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Employees</h1>
                    <button 
                        onClick={() => setShowModal(true)} 
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                        + Add Employee
                    </button>
                </div>

                {/* Search Section */}
                <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-1 relative">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="🔍 Search employees by name, email, department, or position..."
                                    value={searchTerm}
                                    onChange={handleApiSearch}
                                    className="w-full px-4 py-2 pl-10 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                                {searchTerm && (
                                    <button
                                        onClick={clearSearch}
                                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            {searchTerm && (
                                <div className="mt-2 text-sm text-gray-600">
                                    Found {filteredEmployees.length} employee(s) matching "{searchTerm}"
                                </div>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={fetchData}
                                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition duration-200"
                            >
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Employees Table */}
                <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                    {loading ? (
                        <div className="text-center py-8">
                            <div className="text-gray-500">Loading...</div>
                        </div>
                    ) : filteredEmployees.length === 0 ? (
                        <div className="text-center py-8">
                            <div className="text-gray-500">
                                {searchTerm ? `No employees found matching "${searchTerm}"` : 'No employees found'}
                            </div>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">ID</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Phone</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Department</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Position</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.map(emp => (
                                    <tr key={emp.EmployeeID} className="border-t hover:bg-gray-50 transition duration-150">
                                        <td className="px-4 py-3 text-sm">{emp.EmployeeID}</td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{emp.EmpFirstName} {emp.EmpLastName}</div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{emp.EmpEmail}</td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{emp.EmpTelephone}</td>
                                        <td className="px-4 py-3 text-sm">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                                                {emp.DepartName || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">{emp.PosName || '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                emp.EmpStatus === 'on leave' ? 'bg-yellow-100 text-yellow-800' :
                                                emp.EmpStatus === 'on mission' ? 'bg-purple-100 text-purple-800' :
                                                emp.EmpStatus === 'left' ? 'bg-gray-100 text-gray-800' :
                                                emp.EmpStatus === 'blacklisted' ? 'bg-red-100 text-red-800' :
                                                emp.EmpStatus === 'deceased' ? 'bg-black-100 text-black-800' :
                                                'bg-green-100 text-green-800'
                                            }`}>
                                                {emp.EmpStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button 
                                                onClick={() => handleEdit(emp)} 
                                                className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium"
                                            >
                                                Edit
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(emp.EmployeeID)} 
                                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6">
                                <h2 className="text-2xl font-bold mb-4">{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h2>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                            <input 
                                                type="text" 
                                                value={formData.EmpFirstName} 
                                                onChange={(e) => setFormData({...formData, EmpFirstName: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                                required 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                            <input 
                                                type="text" 
                                                value={formData.EmpLastName} 
                                                onChange={(e) => setFormData({...formData, EmpLastName: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                                required 
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                                            <select 
                                                value={formData.EmpGender} 
                                                onChange={(e) => setFormData({...formData, EmpGender: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                                            <input 
                                                type="date" 
                                                value={formData.EmpDateOfBirth} 
                                                onChange={(e) => setFormData({...formData, EmpDateOfBirth: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                                required 
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                        <input 
                                            type="email" 
                                            placeholder="employee@company.com" 
                                            value={formData.EmpEmail} 
                                            onChange={(e) => setFormData({...formData, EmpEmail: e.target.value})} 
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                            required 
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Telephone *</label>
                                        <input 
                                            type="tel" 
                                            placeholder="+250XXXXXXXXX" 
                                            value={formData.EmpTelephone} 
                                            onChange={(e) => setFormData({...formData, EmpTelephone: e.target.value})} 
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                            required 
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <textarea 
                                            placeholder="Employee address" 
                                            value={formData.EmpAddress} 
                                            onChange={(e) => setFormData({...formData, EmpAddress: e.target.value})} 
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                            rows="2"
                                        ></textarea>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Hire Date *</label>
                                            <input 
                                                type="date" 
                                                value={formData.EmpHireDate} 
                                                onChange={(e) => setFormData({...formData, EmpHireDate: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                                required 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
                                            <select 
                                                value={formData.EmpStatus} 
                                                onChange={(e) => setFormData({...formData, EmpStatus: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="on leave">On Leave</option>
                                                <option value="left">Left</option>
                                                <option value="blacklisted">Blacklisted</option>
                                                <option value="deceased">Deceased</option>
                                                <option value="on mission">On Mission</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                            <select 
                                                value={formData.DepartmentID} 
                                                onChange={(e) => setFormData({...formData, DepartmentID: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Department</option>
                                                {departments.map(dept => (
                                                    <option key={dept.DepartmentID} value={dept.DepartmentID}>
                                                        {dept.DepartName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                                            <select 
                                                value={formData.PositionID} 
                                                onChange={(e) => setFormData({...formData, PositionID: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select Position</option>
                                                {positions.map(pos => (
                                                    <option key={pos.PositionID} value={pos.PositionID}>
                                                        {pos.PosName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Username (optional)</label>
                                            <input 
                                                type="text" 
                                                placeholder="Username for login" 
                                                value={formData.UserName} 
                                                onChange={(e) => setFormData({...formData, UserName: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Password (optional)</label>
                                            <input 
                                                type="password" 
                                                placeholder="Password for login" 
                                                value={formData.Password} 
                                                onChange={(e) => setFormData({...formData, Password: e.target.value})} 
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button 
                                            type="button" 
                                            onClick={() => { setShowModal(false); resetForm(); }} 
                                            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition duration-200"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit" 
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                                            disabled={loading}
                                        >
                                            {loading ? 'Saving...' : (editingEmployee ? 'Update' : 'Save')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Employees;