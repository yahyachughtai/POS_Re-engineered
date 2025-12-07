import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShoppingCart, Package, Users, LogOut } from 'lucide-react';

const Sidebar = () => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isAdmin = user?.position === 'Admin';

    const navItems = [
        { icon: ShoppingCart, label: 'POS', path: '/pos' },
        { icon: Package, label: 'Inventory', path: '/inventory' },
        ...(isAdmin ? [{ icon: Users, label: 'Admin', path: '/admin' }] : []),
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/';
    };

    return (
        <div className="h-screen w-64 bg-surface border-r border-slate-800 text-slate-300 flex flex-col">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-2xl font-bold text-accent bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                    POS System
                </h1>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                                ? 'bg-accent/10 text-accent shadow-lg shadow-accent/5'
                                : 'hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
