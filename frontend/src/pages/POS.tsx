import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, ShoppingCart, Trash2, User, RefreshCw, CreditCard } from 'lucide-react';

interface Item {
    item_id: string;
    name: string;
    price: number;
    category: string;
    quantity: number;
}

interface CartItem extends Item {
    cartQuantity: number;
}

const POS = () => {
    const [items, setItems] = useState<Item[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [mode, setMode] = useState<'Sale' | 'Rental' | 'Return'>('Sale');
    const [searchTerm, setSearchTerm] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || '{}'));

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

    const addToCart = (item: Item) => {
        const existing = cart.find(i => i.item_id === item.item_id);
        if (existing) {
            if (existing.cartQuantity < item.quantity) {
                setCart(cart.map(i => i.item_id === item.item_id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i));
            }
        } else {
            setCart([...cart, { ...item, cartQuantity: 1 }]);
        }
    };

    const removeFromCart = (itemId: string) => {
        setCart(cart.filter(i => i.item_id !== itemId));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        if ((mode === 'Rental' || mode === 'Return') && !customerPhone) {
            alert('Customer phone number is required for Rentals and Returns');
            return;
        }

        setLoading(true);
        try {
            const transaction = {
                type: mode,
                total_amount: calculateTotal(),
                items: cart.map(i => ({
                    item_id: i.item_id,
                    name: i.name,
                    price: i.price,
                    quantity: i.cartQuantity
                })),
                customer_phone: customerPhone || undefined,
                employee_username: user.username
            };

            await axios.post('http://localhost:3001/transactions', transaction);
            alert('Transaction Successful!');
            setCart([]);
            setCustomerPhone('');
            fetchItems(); // Refresh stock
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Transaction failed');
        } finally {
            setLoading(false);
        }
    };

    const calculateTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.cartQuantity), 0);
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.item_id.includes(searchTerm)
    );

    return (
        <div className="flex h-[calc(100vh-8rem)] gap-6">
            {/* Left Side - Product Grid */}
            <div className="flex-1 flex flex-col gap-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-white">Point of Sale</h1>

                    <div className="flex bg-surface rounded-lg p-1 border border-slate-800">
                        {['Sale', 'Rental', 'Return'].map((m) => (
                            <button
                                key={m}
                                onClick={() => { setMode(m as any); setCart([]); }}
                                className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === m
                                        ? 'bg-accent text-white shadow-lg'
                                        : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-surface border border-slate-800 rounded-xl p-4 flex gap-4">
                    <Search className="text-slate-400" size={24} />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none focus:outline-none text-white w-full"
                    />
                </div>

                <div className="flex-1 overflow-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pr-2">
                    {filteredItems.map((item) => (
                        <button
                            key={item.item_id}
                            onClick={() => addToCart(item)}
                            disabled={item.quantity === 0 && mode !== 'Return'}
                            className="bg-surface border border-slate-800 rounded-xl p-4 text-left hover:border-accent transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="bg-slate-800 text-slate-400 text-xs px-2 py-1 rounded">
                                    {item.item_id}
                                </span>
                                <span className={`text-xs font-bold px-2 py-1 rounded ${item.quantity > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                                    }`}>
                                    {item.quantity} in stock
                                </span>
                            </div>
                            <h3 className="font-bold text-white mb-1 group-hover:text-accent transition-colors">
                                {item.name}
                            </h3>
                            <p className="text-slate-400 text-sm mb-3">{item.category}</p>
                            <p className="text-xl font-bold text-white">${item.price}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Right Side - Cart */}
            <div className="w-96 bg-surface border border-slate-800 rounded-xl flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <ShoppingCart className="text-accent" />
                        Current Order
                    </h2>
                    <div className="mt-4 flex items-center gap-2 bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                        <User size={18} className="text-slate-400" />
                        <input
                            type="text"
                            placeholder="Customer Phone (Required for Rental/Return)"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="bg-transparent border-none focus:outline-none text-white w-full text-sm"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
                            <ShoppingCart size={48} opacity={0.2} />
                            <p>Cart is empty</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div key={item.item_id} className="flex items-center justify-between bg-slate-900/30 p-3 rounded-lg border border-slate-800">
                                <div>
                                    <h4 className="font-medium text-white">{item.name}</h4>
                                    <p className="text-sm text-slate-400">
                                        ${item.price} x {item.cartQuantity}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-white">
                                        ${(item.price * item.cartQuantity).toFixed(2)}
                                    </span>
                                    <button
                                        onClick={() => removeFromCart(item.item_id)}
                                        className="text-slate-500 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t border-slate-800 bg-slate-900/30">
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-slate-400">Total Amount</span>
                        <span className="text-3xl font-bold text-white">
                            ${calculateTotal().toFixed(2)}
                        </span>
                    </div>

                    <button
                        onClick={handleCheckout}
                        disabled={loading || cart.length === 0}
                        className="w-full bg-accent hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                        {loading ? (
                            <RefreshCw className="animate-spin" />
                        ) : (
                            <>
                                <CreditCard size={20} />
                                Complete {mode}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default POS;
