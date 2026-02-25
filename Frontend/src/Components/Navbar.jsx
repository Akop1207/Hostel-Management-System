import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { useSocket } from "../Context/SocketContext";
import axios from "axios";
import {
  Home,
  User,
  LogOut,
  Hotel,
  Megaphone,
  MessageSquare,
  Bell,
  Bed,
  CreditCard,
  Menu,
  X,
  ChevronDown,
  Settings,
  HelpCircle,
} from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const socket = useSocket();
  const API_URL = import.meta.env.VITE_API_URL;
  const [unread, setUnread] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const fetchUnread = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/notification/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnread(res.data.unreadCount);
    } catch (e) {}
  };

  useEffect(() => {
    if (user) fetchUnread();
  }, [user]);

  useEffect(() => {
    if (!socket || !user) return;
    const handler = (data) => {
      if (!data?.userId || data.userId === user._id) fetchUnread();
    };
    socket.on("notification_update", handler);
    return () => socket.off("notification_update", handler);
  }, [socket, user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMobileOpen(false);
    setProfileOpen(false);
  };

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: "/", label: "Home", icon: <Home size={18} /> },
    { to: "/rooms", label: "Rooms", icon: <Hotel size={18} /> },
    { to: "/my-booking", label: "Bookings", icon: <Bed size={18} /> },
    { to: "/my-payments", label: "Payments", icon: <CreditCard size={18} /> },
    { to: "/notices", label: "Notices", icon: <Megaphone size={18} /> },
    {
      to: "/complaints",
      label: "Complaints",
      icon: <MessageSquare size={18} />,
    },
  ];

  const profileLinks = [
    { to: "/profile", label: "My Profile", icon: <User size={16} /> },
    { to: "/settings", label: "Settings", icon: <Settings size={16} /> },
    { to: "/help", label: "Help & Support", icon: <HelpCircle size={16} /> },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#008DDA] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-20 items-center">
          {/* Logo Section */}
          <div className="flex items-center gap-4 md:gap-8">
            <Link
              to="/"
              className="flex items-center gap-2 md:gap-3 group"
              onClick={() => setMobileOpen(false)}
            >
              <div className="w-9 h-9 md:w-10 md:h-10 bg-white rounded-xl md:rounded-2xl flex items-center justify-center text-[#008DDA] shadow-md group-hover:scale-105 transition-transform">
                <Hotel size={20} className="md:hidden" />
                <Hotel size={24} className="hidden md:block" />
              </div>
              <span className="text-lg md:text-xl font-bold tracking-tight hidden sm:block">
                Hostel<span className="text-[#ACE2E1]">Hub</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                    isActive(link.to)
                      ? "bg-white text-[#008DDA] shadow-md"
                      : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  {link.icon} {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative p-2 md:p-2.5 rounded-lg md:rounded-xl hover:bg-white/10 transition-all"
            >
              <Bell size={20} className="md:w-5 md:h-5" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-red-500 rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-[#008DDA]">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>

            {/* Desktop Profile Dropdown */}
            <div className="hidden lg:block relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl transition-all"
              >
                <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center font-bold text-sm text-[#008DDA]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium max-w-[100px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* Dropdown Menu */}
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl py-2 border border-gray-100">
                  {profileLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-gray-400">{link.icon}</span>
                      {link.label}
                    </Link>
                  ))}
                  <div className="border-t border-gray-100 my-2"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Desktop Sign Out Button (Alternative) */}
            <button
              onClick={handleLogout}
              className="hidden md:flex lg:hidden bg-[#41C9E2] hover:bg-[#ACE2E1] hover:text-[#008DDA] px-4 h-9 rounded-lg items-center gap-2 transition-all text-xs font-medium"
            >
              <LogOut size={16} /> Sign Out
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-all"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#008DDA] border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            {/* User Info */}
            <div className="flex items-center gap-3 p-3 bg-white/10 rounded-xl mb-2">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-lg text-[#008DDA]">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium text-sm">{user.name}</p>
                <p className="text-xs text-white/70">{user.email}</p>
              </div>
            </div>

            {/* Navigation Links */}
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? "bg-white text-[#008DDA]"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                {link.icon} {link.label}
              </Link>
            ))}

            {/* Profile Links */}
            <div className="border-t border-white/10 my-2 pt-2">
              {profileLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 transition-all"
                >
                  {link.icon} {link.label}
                </Link>
              ))}
            </div>

            {/* Sign Out Button */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-white px-4 py-3 rounded-xl text-sm font-medium transition-all mt-2"
            >
              <LogOut size={18} /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Bottom Border */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
    </nav>
  );
};

export default Navbar;
