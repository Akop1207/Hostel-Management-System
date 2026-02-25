import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Bell,
  Calendar,
  Clock,
  AlertCircle,
  Info,
  Megaphone,
  ShieldAlert,
  Filter,
  Search,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Bookmark,
  Star,
  Award,
  Users,
  Building,
  FileText,
  X,
  CheckCircle,
  HelpCircle,
  Pin,
  PinOff,
  Download,
  Printer,
  Share2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import Loader, { MiniLoader } from "../Components/Loader";
import { useSocket } from "../Context/SocketContext";

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [filteredNotices, setFilteredNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [bookmarked, setBookmarked] = useState([]);

  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const fetchNotices = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/notice/active`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotices(res.data.notices);
      setFilteredNotices(res.data.notices);

      // Load bookmarks from localStorage
      const saved = localStorage.getItem("bookmarkedNotices");
      if (saved) {
        setBookmarked(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Failed to fetch notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("notice_update", fetchNotices);
    return () => socket.off("notice_update", fetchNotices);
  }, [socket]);

  useEffect(() => {
    let result = [...notices];

    // Search filter
    if (searchTerm) {
      result = result.filter(
        (notice) =>
          notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          notice.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          notice.createdBy?.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()),
      );
    }

    // Priority filter
    if (filterPriority !== "all") {
      result = result.filter((notice) => notice.priority === filterPriority);
    }

    // Sort by priority and date
    result.sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      const aPriority = priorityOrder[a.priority] || 4;
      const bPriority = priorityOrder[b.priority] || 4;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    setFilteredNotices(result);
  }, [searchTerm, filterPriority, notices]);

  const toggleBookmark = (noticeId) => {
    let newBookmarks;
    if (bookmarked.includes(noticeId)) {
      newBookmarks = bookmarked.filter((id) => id !== noticeId);
    } else {
      newBookmarks = [...bookmarked, noticeId];
    }
    setBookmarked(newBookmarks);
    localStorage.setItem("bookmarkedNotices", JSON.stringify(newBookmarks));
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500 text-white";
      case "high":
        return "bg-orange-500 text-white";
      case "medium":
        return "bg-[#008DDA] text-white";
      case "low":
        return "bg-gray-500 text-white";
      default:
        return "bg-gray-400 text-white";
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case "urgent":
        return <ShieldAlert size={14} />;
      case "high":
        return <AlertCircle size={14} />;
      case "medium":
        return <Info size={14} />;
      case "low":
        return <HelpCircle size={14} />;
      default:
        return <Info size={14} />;
    }
  };

  const getPriorityLabel = (priority) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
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
      });
    }
  };

  const isExpiringSoon = (endTime) => {
    if (!endTime) return false;
    const end = new Date(endTime);
    const now = new Date();
    const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  if (loading) return <Loader />;

  const stats = {
    total: notices.length,
    urgent: notices.filter((n) => n.priority === "urgent").length,
    high: notices.filter((n) => n.priority === "high").length,
    medium: notices.filter((n) => n.priority === "medium").length,
    permanent: notices.filter((n) => n.isLifetime).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <Megaphone className="text-[#008DDA]" size={28} />
                Notice Board
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Stay updated with the latest hostel announcements and events
              </p>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <Filter size={18} />
              Filters
              {(searchTerm || filterPriority !== "all") && (
                <span className="w-2 h-2 bg-[#008DDA] rounded-full"></span>
              )}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Total</p>
            <p className="text-xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-red-500 mb-1">Urgent</p>
            <p className="text-xl font-bold text-gray-800">{stats.urgent}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-orange-500 mb-1">High</p>
            <p className="text-xl font-bold text-gray-800">{stats.high}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-[#008DDA] mb-1">Medium</p>
            <p className="text-xl font-bold text-gray-800">{stats.medium}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-purple-500 mb-1">Permanent</p>
            <p className="text-xl font-bold text-gray-800">{stats.permanent}</p>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search notices by title, content, or issuer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
                />
              </div>

              {/* Priority Filter */}
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            {/* Filter Summary */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Showing {filteredNotices.length} of {notices.length} notices
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterPriority("all");
                }}
                className="text-xs text-[#008DDA] hover:underline flex items-center gap-1"
              >
                <RefreshCw size={12} /> Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* Notices Grid */}
        {filteredNotices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 lg:gap-6">
            {filteredNotices.map((notice) => {
              const isBookmarked = bookmarked.includes(notice._id);
              const expiringSoon = isExpiringSoon(notice.endTime);

              return (
                <div
                  key={notice._id}
                  className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-all duration-300 ${
                    notice.priority === "urgent"
                      ? "border-red-200"
                      : "border-gray-100"
                  }`}
                >
                  {/* Header with Priority */}
                  <div className={`p-4 ${getPriorityColor(notice.priority)}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        {getPriorityIcon(notice.priority)}
                        <span className="text-xs font-medium uppercase tracking-wider">
                          {getPriorityLabel(notice.priority)} Priority
                        </span>
                      </div>
                      <button
                        onClick={() => toggleBookmark(notice._id)}
                        className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        {isBookmarked ? (
                          <Bookmark size={14} fill="white" />
                        ) : (
                          <Bookmark size={14} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      {notice.isLifetime ? (
                        <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1">
                          <Pin size={10} /> Permanent
                        </span>
                      ) : (
                        <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1">
                          <Clock size={10} /> Limited
                        </span>
                      )}
                      {expiringSoon && !notice.isLifetime && (
                        <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-[10px] font-medium animate-pulse">
                          Expiring Soon
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">
                      {notice.title}
                    </h3>

                    <p className="text-sm text-gray-500 mb-4 line-clamp-3">
                      {notice.content}
                    </p>

                    {/* Meta Info */}
                    <div className="space-y-2 text-xs text-gray-500">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        <span>Posted: {formatDate(notice.createdAt)}</span>
                      </div>

                      {!notice.isLifetime && notice.endTime && (
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          <span>Expires: {formatDate(notice.endTime)}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-gray-400" />
                        <span>By: {notice.createdBy?.name || "Admin"}</span>
                      </div>
                    </div>

                    {/* View Details Button */}
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === notice._id ? null : notice._id,
                        )
                      }
                      className="w-full mt-4 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-600 transition-colors flex items-center justify-center gap-2"
                    >
                      {expandedId === notice._id ? "Show Less" : "View Details"}
                      {expandedId === notice._id ? (
                        <ChevronUp size={14} />
                      ) : (
                        <ChevronDown size={14} />
                      )}
                    </button>
                  </div>

                  {/* Expanded Details */}
                  {expandedId === notice._id && (
                    <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                      <div className="space-y-3">
                        <h4 className="text-xs font-medium text-gray-600">
                          Full Notice
                        </h4>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-3 rounded-lg border border-gray-100">
                          {notice.content}
                        </p>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white p-2 rounded-lg border border-gray-100">
                            <p className="text-[10px] text-gray-400">
                              Notice ID
                            </p>
                            <p className="text-xs font-medium text-gray-700">
                              {notice._id.slice(-8)}
                            </p>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-gray-100">
                            <p className="text-[10px] text-gray-400">
                              Issuer Role
                            </p>
                            <p className="text-xs font-medium text-gray-700 capitalize">
                              {notice.createdBy?.role || "Admin"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Megaphone size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              No Notices Found
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              {notices.length === 0
                ? "There are no active notices at the moment. Check back later for updates."
                : "No notices match your current filters."}
            </p>
            {notices.length > 0 && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterPriority("all");
                }}
                className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Information Card */}
        <div className="mt-8 bg-[#F7EEDD]/30 rounded-xl p-6 border border-[#F7EEDD]">
          <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Info size={18} className="text-[#008DDA]" /> About Notices
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xs font-bold mt-0.5">
                !
              </div>
              <div>
                <p className="font-medium text-gray-700">Urgent Priority</p>
                <p className="text-xs text-gray-500">
                  Requires immediate attention
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Pin size={16} className="text-purple-500 mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Permanent Notices</p>
                <p className="text-xs text-gray-500">
                  Always visible, never expire
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Bookmark size={16} className="text-[#008DDA] mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Bookmark</p>
                <p className="text-xs text-gray-500">
                  Save important notices for later
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoticeBoard;
