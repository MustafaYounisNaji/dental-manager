
import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  LogOut, 
  CalendarRange, 
  Wallet, 
  FlaskConical, 
  Settings,
  X
} from 'lucide-react';
import { View } from '../types';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  doctorName: string;
  isDarkMode: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, doctorName, isDarkMode, isOpen, onClose }) => {
  const menuItems = [
    { id: 'dashboard' as View, label: 'لوحة المعلومات', icon: LayoutDashboard },
    { id: 'patients' as View, label: 'المرضى', icon: Users },
    { id: 'appointments' as View, label: 'المواعيد', icon: Calendar },
    { id: 'weekly-schedule' as View, label: 'جدول الأسبوع', icon: CalendarRange },
    { id: 'finances' as View, label: 'الحسابات المالية', icon: Wallet },
    { id: 'lab' as View, label: 'المختبر', icon: FlaskConical },
    { id: 'settings' as View, label: 'الإعدادات', icon: Settings },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed lg:sticky top-0 right-0 h-screen w-64 z-50 transition-transform duration-300 ease-in-out
        ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} 
        ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
        border-l flex flex-col shadow-xl lg:shadow-none
      `}>
        <div className={`p-6 flex items-center justify-between border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-50'}`}>
          <div className="text-teal-600 font-black text-xl">DentaAI</div>
          <button 
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center justify-end gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? `${isDarkMode ? 'bg-teal-900/30' : 'bg-teal-50/50'} text-teal-600 font-bold` 
                    : `${isDarkMode ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-50'} hover:text-slate-700`
                }`}
              >
                <span className="text-[15px]">{item.label}</span>
                <Icon className={`w-5 h-5 ${isActive ? 'text-teal-600' : 'text-slate-400'}`} />
              </button>
            );
          })}
        </nav>

        <div className={`p-6 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-50'} space-y-4`}>
          <div className="flex flex-col items-center gap-1 text-center">
             <p className={`text-sm font-bold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{doctorName}</p>
             <p className="text-xs text-teal-600 font-medium">طبيب مسؤول</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-slate-400 hover:text-red-500 text-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
