import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingDept, setEditingDept] = useState(null);
    const [formData, setFormData] = useState({ DepartName: '' });

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        const res = await axios.get('http://localhost:5000/api/departments');
        setDepartments(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingDept) {
            await axios.put(`http://localhost:5000/api/departments/${editingDept.DepartmentID}`, formData);
        } else {
            await axios.post('http://localhost:5000/api/departments', formData);
        }
        fetchDepartments();
        setShowModal(false);
        setFormData({ DepartName: '' });
        setEditingDept(null);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this department?')) {
            await axios.delete(`http://localhost:5000/api/departments/${id}`);
            fetchDepartments();
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Departments</h1>
                    <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Add Department</button>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {departments.map(dept => (
                            <div key={dept.DepartmentID} className="border rounded-lg p-4 hover:shadow-md transition">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-semibold">{dept.DepartName}</h3>
                                    <div>
                                        <button onClick={() => { setEditingDept(dept); setFormData(dept); setShowModal(true); }} className="text-blue-600 hover:text-blue-800 mr-2">Edit</button>
                                        <button onClick={() => handleDelete(dept.DepartmentID)} className="text-red-600 hover:text-red-800">Delete</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                            <h2 className="text-2xl font-bold mb-4">{editingDept ? 'Edit Department' : 'Add Department'}</h2>
                            <form onSubmit={handleSubmit}>
                                <input type="text" placeholder="Department Name" value={formData.DepartName} onChange={(e) => setFormData({...formData, DepartName: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" required />
                                <div className="flex justify-end space-x-3">
                                    <button type="button" onClick={() => { setShowModal(false); setFormData({ DepartName: '' }); setEditingDept(null); }} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600">Cancel</button>
                                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Save</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Departments;