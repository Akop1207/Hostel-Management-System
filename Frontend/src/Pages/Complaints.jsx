import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  MessageSquare,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Send,
  Filter,
  ArrowLeft,
  X,
  Info,
  Search,
  Calendar,
  Tag,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Download,
  Printer,
  RefreshCw,
  Bell,
  ThumbsUp,
  ThumbsDown,
  Star,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Loader, { MiniLoader } from "../Components/Loader";
import { useSocket } from "../Context/SocketContext";

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    dismissed: 0,
  });

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "Other",
    priority: "medium",
    attachments: [],
  });

  const categories = [
    "Maintenance",
    "Food",
    "Cleaning",
    "Security",
    "Internet",
    "Electricity",
    "Water",
    "Noise",
    "Other",
  ];

  const priorities = [
    { value: "low", label: "Low", color: "bg-green-100 text-green-600" },
    {
      value: "medium",
      label: "Medium",
      color: "bg-yellow-100 text-yellow-600",
    },
    { value: "high", label: "High", color: "bg-orange-100 text-orange-600" },
    { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-600" },
  ];

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/complaint/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComplaints(res.data.complaints);
      setFilteredComplaints(res.data.complaints);

      // Calculate stats
      const stats = {
        total: res.data.complaints.length,
        pending: res.data.complaints.filter((c) => c.status === "pending")
          .length,
        inProgress: res.data.complaints.filter(
          (c) => c.status === "in-progress",
        ).length,
        resolved: res.data.complaints.filter((c) => c.status === "resolved")
          .length,
        dismissed: res.data.complaints.filter((c) => c.status === "dismissed")
          .length,
      };
      setStats(stats);
    } catch (err) {
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("complaint_update", fetchComplaints);
    return () => socket.off("complaint_update", fetchComplaints);
  }, [socket]);

  useEffect(() => {
    let result = [...complaints];

    // Filter by status
    if (filterStatus !== "all") {
      result = result.filter((c) => c.status === filterStatus);
    }

    // Filter by category
    if (filterCategory !== "all") {
      result = result.filter((c) => c.category === filterCategory);
    }

    // Search filter
    if (searchTerm) {
      result = result.filter(
        (c) =>
          c.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c._id.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Sort by date (newest first)
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    setFilteredComplaints(result);
  }, [filterStatus, filterCategory, searchTerm, complaints]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (formData.subject.length < 5) {
      toast.error("Subject must be at least 5 characters");
      return;
    }
    if (formData.description.length < 10) {
      toast.error("Description must be at least 10 characters");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/complaint/create`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Complaint filed successfully");
      setShowForm(false);
      setFormData({
        subject: "",
        description: "",
        category: "Other",
        priority: "medium",
        attachments: [],
      });
      fetchComplaints();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-600 border-green-200";
      case "in-progress":
        return "bg-blue-100 text-[#008DDA] border-blue-200";
      case "dismissed":
        return "bg-red-100 text-red-600 border-red-200";
      default:
        return "bg-orange-100 text-orange-600 border-orange-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "resolved":
        return <CheckCircle2 size={16} />;
      case "in-progress":
        return <Clock size={16} />;
      case "dismissed":
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-600";
      case "high":
        return "bg-orange-100 text-orange-600";
      case "medium":
        return "bg-yellow-100 text-yellow-600";
      default:
        return "bg-green-100 text-green-600";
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
      });
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#008DDA] font-medium mb-4 transition-colors group"
          >
            <ArrowLeft
              size={18}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Back to Home
          </button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                <MessageSquare className="text-[#008DDA]" size={28} />
                Complaints Desk
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Submit and track your hostel-related issues or suggestions
              </p>
            </div>

            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 bg-[#008DDA] hover:bg-[#41C9E2] text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-[#008DDA]/30"
            >
              {showForm ? <X size={18} /> : <Plus size={18} />}
              {showForm ? "Close Form" : "New Complaint"}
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
            <p className="text-xs text-orange-500 mb-1">Pending</p>
            <p className="text-xl font-bold text-gray-800">{stats.pending}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-blue-500 mb-1">In Progress</p>
            <p className="text-xl font-bold text-gray-800">
              {stats.inProgress}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-green-500 mb-1">Resolved</p>
            <p className="text-xl font-bold text-gray-800">{stats.resolved}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-red-500 mb-1">Dismissed</p>
            <p className="text-xl font-bold text-gray-800">{stats.dismissed}</p>
          </div>
        </div>

        {/* Complaint Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-8 overflow-hidden animate-fadeIn">
            <div className="bg-gradient-to-r from-[#008DDA] to-[#41C9E2] px-6 py-4 text-white">
              <h2 className="text-lg font-bold">Submit New Complaint</h2>
              <p className="text-sm text-white/80">
                Our team typically responds within 24-48 hours
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Subject */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm"
                    placeholder="Briefly describe the issue"
                    maxLength="100"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    {formData.subject.length}/100 characters
                  </p>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm"
                  >
                    {priorities.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows="5"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm resize-none"
                    placeholder="Explain the situation in detail. Include room number, time, and any relevant information."
                    maxLength="500"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">
                    {formData.description.length}/500 characters
                  </p>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-3 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-[2] px-4 py-3 bg-[#008DDA] hover:bg-[#41C9E2] text-white rounded-lg text-sm font-medium shadow-lg shadow-[#008DDA]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <MiniLoader size="sm" color="white" />
                  ) : (
                    <>
                      <Send size={18} /> Submit Complaint
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filters and Search */}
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
                placeholder="Search complaints..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              />
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Showing {filteredComplaints.length} of {complaints.length}{" "}
              complaints
            </p>
            <button
              onClick={() => {
                setFilterStatus("all");
                setFilterCategory("all");
                setSearchTerm("");
              }}
              className="text-xs text-[#008DDA] hover:underline flex items-center gap-1"
            >
              <RefreshCw size={12} /> Clear Filters
            </button>
          </div>
        </div>

        {/* Complaints List */}
        <div className="space-y-4">
          {filteredComplaints.length > 0 ? (
            filteredComplaints.map((complaint) => (
              <div
                key={complaint._id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all"
              >
                {/* Complaint Header */}
                <div className="p-5">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-medium flex items-center gap-1 ${getStatusColor(complaint.status)}`}
                        >
                          {getStatusIcon(complaint.status)}
                          {complaint.status}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${getPriorityColor(complaint.priority || "medium")}`}
                        >
                          {complaint.priority || "Medium"}
                        </span>
                        <span className="text-[10px] text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                          {complaint.category}
                        </span>
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(complaint.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-gray-800 mb-1">
                        {complaint.subject}
                      </h3>

                      <p className="text-sm text-gray-500 line-clamp-2">
                        {complaint.description}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === complaint._id ? null : complaint._id,
                        )
                      }
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      {expandedId === complaint._id ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>
                  </div>

                  {/* Complaint ID */}
                  <div className="mt-3 text-[10px] text-gray-400">
                    ID: {complaint._id}
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedId === complaint._id && (
                  <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                    {/* Full Description */}
                    <div className="mb-4">
                      <h4 className="text-xs font-medium text-gray-600 mb-2">
                        Full Description
                      </h4>
                      <p className="text-sm text-gray-700 bg-white p-4 rounded-lg border border-gray-100">
                        {complaint.description}
                      </p>
                    </div>

                    {/* Response */}
                    {complaint.response && (
                      <div className="mb-4">
                        <h4 className="text-xs font-medium text-green-600 mb-2 flex items-center gap-1">
                          <MessageSquare size={14} /> Response from Management
                        </h4>
                        <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                          <p className="text-sm text-gray-700 italic">
                            "{complaint.response}"
                          </p>
                          {complaint.respondedAt && (
                            <p className="text-[10px] text-gray-400 mt-2">
                              Responded on{" "}
                              {new Date(complaint.respondedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Timeline */}
                    <div>
                      <h4 className="text-xs font-medium text-gray-600 mb-2">
                        Timeline
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-2 h-2 bg-[#008DDA] rounded-full"></div>
                          <span className="text-gray-500">Created:</span>
                          <span className="font-medium text-gray-700">
                            {new Date(complaint.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {complaint.updatedAt &&
                          complaint.updatedAt !== complaint.createdAt && (
                            <div className="flex items-center gap-2 text-xs">
                              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                              <span className="text-gray-500">
                                Last Updated:
                              </span>
                              <span className="font-medium text-gray-700">
                                {new Date(complaint.updatedAt).toLocaleString()}
                              </span>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                No Complaints Found
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {complaints.length === 0
                  ? "You haven't filed any complaints yet."
                  : "No complaints match your current filters."}
              </p>
              {complaints.length > 0 ? (
                <button
                  onClick={() => {
                    setFilterStatus("all");
                    setFilterCategory("all");
                    setSearchTerm("");
                  }}
                  className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={() => setShowForm(true)}
                  className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
                >
                  File Your First Complaint
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyComplaints;
