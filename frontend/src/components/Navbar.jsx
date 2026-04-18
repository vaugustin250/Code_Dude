import React, { useState } from 'react';
import { Menu, LogOut, Moon, Sun, Settings, Users, FileUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ onMenuClick, isDark, onThemeToggle, onTeamClick, onFilesClick, activeProjectId }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
        >
          <Menu size={24} className="text-gray-900 dark:text-gray-100" />
        </button>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
          CodeBuddy
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {activeProjectId && (
          <>
            <button
              onClick={onTeamClick}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
              title="Team Members"
            >
              <Users size={20} className="text-gray-600 dark:text-gray-400" />
            </button>
            <button
              onClick={onFilesClick}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
              title="Upload Files"
            >
              <FileUp size={20} className="text-gray-600 dark:text-gray-400" />
            </button>
          </>
        )}

        <button
          onClick={onThemeToggle}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
        >
          {isDark ? (
            <Sun size={20} className="text-yellow-500" />
          ) : (
            <Moon size={20} className="text-gray-600" />
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition"
          >
            <img
              src={user?.avatar || 'https://i.pravatar.cc/150?img=1'}
              alt="Avatar"
              className="w-8 h-8 rounded-full"
            />
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {user?.username || 'User'}
            </span>
          </button>

          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.email}</p>
              </div>
              <button className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 transition">
                <Settings size={18} />
                <span className="text-sm">Settings</span>
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900 flex items-center gap-2 text-red-600 transition"
              >
                <LogOut size={18} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
