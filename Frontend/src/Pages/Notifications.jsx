import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Bell,
  CheckCircle,
  Clock,
  CreditCard,
  Hotel,
  MessageSquare,
  Megaphone,
  AlertTriangle,
  X,
  Check,
  Filter,
  Search,
  ArrowLeft,
  Calendar,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  Inbox,
  Star,
  StarOff,
  Download,
  Printer,
  Settings,
  ChevronDown,
  ChevronUp,
  Info,
  AlertCircle,
  Shield,
  Gift,
  Award,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../Context/SocketContext";
import { useAuth } from "../Context/AuthContext";
import Loader, { MiniLoader } from "../Components/Loader";
import { toast } from "react-hot-toast";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("all");
  const [filterRead, setFilterRead] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [selectMode, setSelectMode] = useState(false);

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();
  const { user } = useAuth();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/notification/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data.notifications);
      setFilteredNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handler = (data) => {
      if (!data?.userId || data.userId === user?._id) {
        fetchNotifications();
        toast.success("New notification received!");
      }
    };
    socket.on("notification_update", handler);
    return () => socket.off("notification_update", handler);
  }, [socket, user]);

  useEffect(() => {
    let result = [...notifications];

    // Filter by type
    if (filterType !== "all") {
      result = result.filter((n) => n.type === filterType);
    }

    // Filter by read status
    if (filterRead === "unread") {
      result = result.filter((n) => !n.isRead);
    } else if (filterRead === "read") {
      result = result.filter((n) => n.isRead);
    }

    // Search filter
    if (searchTerm) {
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          n.message.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Sort by date (newest first)
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    setFilteredNotifications(result);
  }, [filterType, filterRead, searchTerm, notifications]);

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/notification/read/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      fetchNotifications();
      toast.success("Marked as read");
    } catch (err) {
      console.error(err);
      toast.error("Failed to mark as read");
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/notification/read-all`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      fetchNotifications();
      toast.success("All notifications marked as read");
      setSelectMode(false);
      setSelectedNotifications([]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to mark all as read");
    }
  };

  const markSelectedAsRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await Promise.all(
        selectedNotifications.map((id) =>
          axios.put(
            `${API_URL}/notification/read/${id}`,
            {},
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          ),
        ),
      );
      fetchNotifications();
      toast.success(
        `${selectedNotifications.length} notifications marked as read`,
      );
      setSelectedNotifications([]);
      setSelectMode(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to mark selected as read");
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/notification/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
      toast.success("Notification deleted");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete notification");
    }
  };

  const deleteSelected = async () => {
    if (
      !window.confirm(`Delete ${selectedNotifications.length} notifications?`)
    )
      return;
    try {
      const token = localStorage.getItem("token");
      await Promise.all(
        selectedNotifications.map((id) =>
          axios.delete(`${API_URL}/notification/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ),
      );
      fetchNotifications();
      toast.success(`${selectedNotifications.length} notifications deleted`);
      setSelectedNotifications([]);
      setSelectMode(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete notifications");
    }
  };

  const toggleSelect = (id) => {
    if (selectedNotifications.includes(id)) {
      setSelectedNotifications(selectedNotifications.filter((n) => n !== id));
    } else {
      setSelectedNotifications([...selectedNotifications, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map((n) => n._id));
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "rent_reminder":
        return <CreditCard size={18} />;
      case "booking_update":
        return <Hotel size={18} />;
      case "complaint_update":
        return <MessageSquare size={18} />;
      case "notice":
        return <Megaphone size={18} />;
      case "payment":
        return <CheckCircle size={18} />;
      case "alert":
        return <AlertTriangle size={18} />;
      case "reminder":
        return <Clock size={18} />;
      case "promo":
        return <Gift size={18} />;
      case "achievement":
        return <Award size={18} />;
      default:
        return <Bell size={18} />;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case "rent_reminder":
        return "bg-orange-100 text-orange-600";
      case "booking_update":
        return "bg-blue-100 text-[#008DDA]";
      case "complaint_update":
        return "bg-purple-100 text-purple-600";
      case "payment":
        return "bg-green-100 text-green-600";
      case "alert":
        return "bg-red-100 text-red-600";
      case "notice":
        return "bg-yellow-100 text-yellow-600";
      case "reminder":
        return "bg-indigo-100 text-indigo-600";
      case "promo":
        return "bg-pink-100 text-pink-600";
      case "achievement":
        return "bg-amber-100 text-amber-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now - d);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  };

  const notificationTypes = [
    { value: "all", label: "All Types" },
    { value: "rent_reminder", label: "Rent Reminders" },
    { value: "booking_update", label: "Booking Updates" },
    { value: "complaint_update", label: "Complaint Updates" },
    { value: "payment", label: "Payments" },
    { value: "notice", label: "Notices" },
    { value: "alert", label: "Alerts" },
    { value: "reminder", label: "Reminders" },
  ];

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#008DDA] font-medium mb-4 transition-colors group"
          >
            <ArrowLeft
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Back
          </button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Bell className="text-[#008DDA]" size={28} />
                Notifications
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                You have{" "}
                <span className="font-medium text-[#008DDA]">
                  {unreadCount}
                </span>{" "}
                unread notification{unreadCount !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && !selectMode && (
                <button
                  onClick={markAllAsRead}
                  className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors flex items-center gap-2"
                >
                  <Check size={16} /> Mark All Read
                </button>
              )}

              <button
                onClick={() => setSelectMode(!selectMode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  selectMode
                    ? "bg-[#008DDA] text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {selectMode ? <X size={16} /> : <Check size={16} />}
                {selectMode ? "Cancel" : "Select"}
              </button>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Filter size={16} />
                Filters
              </button>
            </div>
          </div>
        </div>

        {/* Selection Bar */}
        {selectMode && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <button
                onClick={toggleSelectAll}
                className="text-sm text-gray-600 hover:text-[#008DDA]"
              >
                {selectedNotifications.length === filteredNotifications.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
              <span className="text-sm text-gray-500">
                {selectedNotifications.length} selected
              </span>
            </div>

            <div className="flex items-center gap-2">
              {selectedNotifications.length > 0 && (
                <>
                  <button
                    onClick={markSelectedAsRead}
                    className="px-3 py-1.5 bg-[#008DDA] text-white rounded-lg text-xs font-medium hover:bg-[#41C9E2] transition-colors flex items-center gap-1"
                  >
                    <Check size={14} /> Mark Read
                  </button>
                  <button
                    onClick={deleteSelected}
                    className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
                />
              </div>

              {/* Type Filter */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              >
                {notificationTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>

              {/* Read Status Filter */}
              <select
                value={filterRead}
                onChange={(e) => setFilterRead(e.target.value)}
                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              >
                <option value="all">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
            </div>

            {/* Filter Summary */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Showing {filteredNotifications.length} of {notifications.length}{" "}
                notifications
              </p>
              <button
                onClick={() => {
                  setFilterType("all");
                  setFilterRead("all");
                  setSearchTerm("");
                }}
                className="text-xs text-[#008DDA] hover:underline flex items-center gap-1"
              >
                <RefreshCw size={12} /> Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((n) => (
              <div
                key={n._id}
                className={`bg-white rounded-lg shadow-sm border transition-all hover:shadow-md ${
                  n.isRead
                    ? "border-gray-100"
                    : "border-[#008DDA]/30 bg-[#008DDA]/5"
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    {/* Selection Checkbox */}
                    {selectMode && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(n._id);
                        }}
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                          selectedNotifications.includes(n._id)
                            ? "bg-[#008DDA] border-[#008DDA] text-white"
                            : "border-gray-300 hover:border-[#008DDA]"
                        }`}
                      >
                        {selectedNotifications.includes(n._id) && (
                          <Check size={12} />
                        )}
                      </button>
                    )}

                    {/* Icon */}
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${getIconColor(n.type)}`}
                    >
                      {getIcon(n.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-800 text-sm">
                              {n.title}
                            </h3>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-[#008DDA] animate-pulse"></span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                            <Calendar size={10} />
                            {formatDate(n.createdAt)}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          {n.link && (
                            <button
                              onClick={() => navigate(n.link)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                              title="View details"
                            >
                              <Eye size={16} />
                            </button>
                          )}

                          {!n.isRead && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(n._id);
                              }}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                              title="Mark as read"
                            >
                              <Check size={16} />
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(n._id);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>

                          <button
                            onClick={() =>
                              setExpandedId(expandedId === n._id ? null : n._id)
                            }
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500 md:hidden"
                          >
                            {expandedId === n._id ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Expanded Content (Mobile) */}
                      {expandedId === n._id && (
                        <div className="mt-3 pt-3 border-t border-gray-100 md:hidden">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-2">
                            ID: {n._id}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Inbox size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                No Notifications
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {notifications.length === 0
                  ? "You don't have any notifications yet."
                  : "No notifications match your current filters."}
              </p>
              {notifications.length > 0 && (
                <button
                  onClick={() => {
                    setFilterType("all");
                    setFilterRead("all");
                    setSearchTerm("");
                  }}
                  className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-[#F7EEDD]/30 rounded-lg p-4 border border-[#F7EEDD]">
          <div className="flex items-start gap-3">
            <Info size={18} className="text-[#008DDA] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-gray-800 mb-1">
                About Notifications
              </h4>
              <p className="text-xs text-gray-500">
                Notifications keep you updated about rent reminders, booking
                updates, complaint responses, and important announcements.
                Unread notifications are highlighted in blue.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
