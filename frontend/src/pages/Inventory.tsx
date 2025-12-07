import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, Package, Edit, Trash2 } from 'lucide-react';

interface Item {
    _id: string;
    item_id: string;
    name: string;
    category: 'Sale' | 'Rental';
    price: number;
    quantity: number;
}

const Inventory = () => {
    const [items, setItems] = useState<Item[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        item_id: '',
        name: '',
        category: 'Sale',
        price: 0,
        quantity: 0
    });

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const response = await axios.get('http://localhost:3001/items');
            setItems(response.data);
        } catch (error) {
            console.error('Error fetching items:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3001/items', formData);
            setIsModalOpen(false);
            fetchItems();
            setFormData({ item_id: '', name: '', category: 'Sale', price: 0, quantity: 0 });
        } catch (error) {
            console.error('Error creating item:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await axios.delete(`http://localhost:3001/items/${id}`);
                fetchItems();
            } catch (error) {
                console.error('Error deleting item:', error);
            }
        }
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.item_id.includes(searchTerm)
    );

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Inventory</h1>
                    <p className="text-slate-400 mt-2">Manage products and rental items</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-accent hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            <div className="flex gap-4 bg-surface border border-slate-800 rounded-xl p-4">
                <Search className="text-slate-400" size={24} />
                <input
                    type="text"
                    placeholder="Search by name or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-transparent border-none focus:outline-none text-white w-full"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                    <div key={item._id} className="bg-surface border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors group">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-lg ${item.category === 'Sale' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                                }`}>
                                <Package size={24} />
                            </div>
                            <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded">
                                ID: {item.item_id}
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                        <p className="text-slate-400 text-sm mb-4">{item.category}</p>

                        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold">Price</p>
                                <p className="text-white font-medium">${item.price}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-500 uppercase font-bold">Stock</p>
                                <p className={`font-medium ${item.quantity < 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {item.quantity} units
                                </p>
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={() => handleDelete(item._id)}
                                className="p-2 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-surface border border-slate-800 rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold text-white mb-6">Add New Item</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-300">Item ID</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.item_id}
                                    onChange={(e) => setFormData({ ...formData, item_id: e.target.value })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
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
                                <label className="text-sm font-medium text-slate-300">Price</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-300">Quantity</label>
                                <input
                                    type="number"
                                    required
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-300">Category</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value as 'Sale' | 'Rental' })}
                                    className="w-full mt-1 bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-accent outline-none"
                                >
                                    <option value="Sale">Sale</option>
                                    <option value="Rental">Rental</option>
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
                                    Create Item
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
