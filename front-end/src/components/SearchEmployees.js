import React, { useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const SearchEmployees = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) {
            alert('Please enter a search term');
            return;
        }

        setLoading(true);
        setSearched(true);
        try {
            const res = await axios.get(`http://localhost:5000/api/employees/search?q=${searchTerm}`);
            setSearchResults(res.data);
        } catch (error) {
            console.error('Search error:', error);
            alert('Error performing search');
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setSearchTerm('');
        setSearchResults([]);
        setSearched(false);
    };

    return (
        <div>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Search Employees</h1>
                
                {/* Search Form */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                placeholder="Search by name, email, department, position, or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                                disabled={loading}
                            >
                                {loading ? 'Searching...' : 'Search'}
                            </button>
                            <button
                                type="button"
                                onClick={handleClear}
                                className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition duration-200"
                            >
                                Clear
                            </button>
                        </div>
                    </form>
                </div>

                {/* Search Results */}
                {searched && (
                    <div className="bg-white rounded-lg shadow-md overflow-hidden">
                        <div className="bg-gray-50 px-6 py-3 border-b">
                            <h2 className="text-lg font-semibold text-gray-800">
                                Search Results 
                                <span className="text-sm text-gray-500 ml-2">
                                    ({searchResults.length} employee(s) found)
                                </span>
                            </h2>
                        </div>
                        
                        {loading ? (
                            <div className="text-center py-8">
                                <div className="text-gray-500">Searching...</div>
                            </div>
                        ) : searchResults.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="text-gray-500">
                                    No employees found matching "{searchTerm}"
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Email</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Phone</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Department</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Position</th>
                                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {searchResults.map(emp => (
                                            <tr key={emp.EmployeeID} className="border-t hover:bg-gray-50">
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-gray-900">
                                                        {emp.EmpFirstName} {emp.EmpLastName}
                                                    </div>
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
                                                        'bg-green-100 text-green-800'
                                                    }`}>
                                                        {emp.EmpStatus}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchEmployees;