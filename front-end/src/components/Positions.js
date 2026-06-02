import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const Positions = () => {
    const [positions, setPositions] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingPos, setEditingPos] = useState(null);
    const [formData, setFormData] = useState({ PosName: '', RequiredQualification: '' });

    useEffect(() => {
        fetchPositions();
    }, []);

    const fetchPositions = async () => {
        const res = await axios.get('http://localhost:5000/api/positions');
        setPositions(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingPos) {
            await axios.put(`http://localhost:5000/api/positions/${editingPos.PositionID}`, formData);
        } else {
            await axios.post('http://localhost:5000/api/positions', formData);
        }
        fetchPositions();
        setShowModal(false);
        setFormData({ PosName: '', RequiredQualification: '' });
        setEditingPos(null);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this position?')) {
            await axios.delete(`http://localhost:5000/api/positions/${id}`);
            fetchPositions();
        }
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Positions</h1>
                    <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Add Position</button>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {positions.map(pos => (
                            <div key={pos.PositionID} className="border rounded-lg p-4 hover:shadow-md transition">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-lg font-semibold">{pos.PosName}</h3>
                                        <p className="text-gray-600 text-sm mt-1">{pos.RequiredQualification || 'No qualification specified'}</p>
                                    </div>
                                    <div>
                                        <button onClick={() => { setEditingPos(pos); setFormData(pos); setShowModal(true); }} className="text-blue-600 hover:text-blue-800 mr-2">Edit</button>
                                        <button onClick={() => handleDelete(pos.PositionID)} className="text-red-600 hover:text-red-800">Delete</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                            <h2 className="text-2xl font-bold mb-4">{editingPos ? 'Edit Position' : 'Add Position'}</h2>
                            <form onSubmit={handleSubmit}>
                                <input type="text" placeholder="Position Name" value={formData.PosName} onChange={(e) => setFormData({...formData, PosName: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" required />
                                <textarea placeholder="Required Qualification" value={formData.RequiredQualification} onChange={(e) => setFormData({...formData, RequiredQualification: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4" rows="3"></textarea>
                                <div className="flex justify-end space-x-3">
                                    <button type="button" onClick={() => { setShowModal(false); setFormData({ PosName: '', RequiredQualification: '' }); setEditingPos(null); }} className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600">Cancel</button>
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

export default Positions;