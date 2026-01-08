
import React, { useState } from 'react';
import { User } from '../types';
import { 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X,
  BookOpen,
  Link2
} from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  user: User | null;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, activeTab, onTabChange, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'resources', icon: BookOpen, label: 'Resources' },
  ];

  const handleNavClick = (id: string) => {
    onTabChange(id);
    setIsOpen(false);
  };

  return (
    <>
      <button 
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 bg-slate-800 rounded-lg md:hidden text-white"
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      <motion.div 
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 transform md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-6 border-b border-slate-800 flex items-center justify-center">
             <span className="text-2xl font-black text-white tracking-tighter">ZLS</span>
        </div>

        <div className="relative z-20 mx-4 mt-4">
          <div 
            className="w-full bg-slate-800/50 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all p-3 rounded-xl flex items-center gap-3 text-left group cursor-default"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              {user?.name.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden flex-1">
              <h4 className="text-white font-medium truncate text-sm">{user?.name || 'Guest'}</h4>
              <p className="text-xs text-slate-400 truncate group-hover:text-blue-300 transition-colors">Operator</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-zls-accent/10 text-zls-accent border border-zls-accent/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
              {activeTab === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-zls-accent shadow-[0_0_8px_cyan]" />}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 flex flex-col gap-2">
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-red-400 transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium text-sm">Log Out</span>
          </button>
        </div>
      </motion.div>
    </>
  );
};

export default Sidebar;
