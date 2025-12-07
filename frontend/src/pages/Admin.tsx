import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Shield, User } from 'lucide-react';

interface Employee {
    _id: string;
    username: string;
    name: string;
    position: string;
}

const Admin = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        name: '',
        password: '',
        position: 'Cashier'
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await axios.get('http://localhost:3001/employees');
            setEmployees(response.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/employees', formData);
            setIsModalOpen(false);
            fetchEmployees();
            setFormData({ username: '', name: '', password: '', position: 'Cashier' });
        } catch (error) {
            console.error('Error creating employee:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await axios.delete(`http://localhost:3001/employees/${id}`);
                fetchEmployees();
            } catch (error) {
                console.error('Error deleting employee:', error);
            }
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Employee Management</h1>
                    <p className="text-slate-400 mt-2">Manage staff access and roles</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Plus size={20} />
                    Add Employee
                </button>
            </div>

            <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-900/50">
                        <tr>
                            <th className="p-4 text-slate-400 font-medium">Name</th>
                            <th className="p-4 text-slate-400 font-medium">Username</th>
                            <th className="p-4 text-slate-400 font-medium">Role</th>
                            <th className="p-4 text-slate-400 font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {employees.map((emp) => (
                            <tr key={emp._id} className="hover:bg-slate-800/50 transition-colors">
                                <td className="p-4 text-white font-medium">{emp.name}</td>
                                <td className="p-4 text-slate-300">{emp.username}</td>
                                <td className="p-4">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${emp.position === 'Admin'
                                            ? 'bg-purple-500/10 text-purple-400'
                                            : 'bg-emerald-500/10 text-emerald-400'
                                        }`}>
                                        {emp.position === 'Admin' ? <Shield size={12} /> : <User size={12} />}
                                        {emp.position}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <button
                                        onClick={() => handleDelete(emp._id)}
                                        className="text-slate-400 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-surface border border-slate-800 rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-white mb-6">Add New Employee</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-300">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-300">Username</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-300">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-300">Role</label>
                                <select
                                    value={formData.position}
                                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                >
                                    <option value="Cashier">Cashier</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="bg-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                                >
                                    Create Employee
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
