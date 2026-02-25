import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  IndianRupee,
  Wallet,
  MessageSquare,
  Send,
  Hourglass,
  X,
  Download,
  Printer,
  Filter,
  Search,
  PieChart,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Bell,
  Shield,
  Award,
  FileText,
  Home,
  User,
  Phone,
  Mail,
  HelpCircle,
  Info,
  ExternalLink,
  RefreshCw,
  Zap,
  Coffee,
  Wifi,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../Context/SocketContext";
import Loader, { MiniLoader } from "../Components/Loader";

const MyPayments = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReasonModal, setShowReasonModal] = useState(null);
  const [delayReason, setDelayReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [showStats, setShowStats] = useState(true);

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/payment/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPayments(res.data.payments);
      setFilteredPayments(res.data.payments);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("payment_update", fetchPayments);
    return () => socket.off("payment_update", fetchPayments);
  }, [socket]);

  useEffect(() => {
    let result = [...payments];

    // Filter by type
    if (filterType !== "all") {
      result = result.filter((p) => p.type === filterType);
    }

    // Filter by status
    if (filterStatus !== "all") {
      result = result.filter((p) => p.status === filterStatus);
    }

    // Search filter
    if (searchTerm) {
      result = result.filter(
        (p) =>
          p.forMonth?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.type?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Sort by due date (newest first)
    result.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));

    setFilteredPayments(result);
  }, [filterType, filterStatus, searchTerm, payments]);

  const handlePayOnline = async (paymentId) => {
    try {
      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        toast.error("Payment gateway not loaded. Please refresh the page.");
        return;
      }

      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_URL}/payment/create-order`,
        { paymentId },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const { orderId, amount, currency, key } = res.data;

      if (!orderId || !amount || !currency || !key) {
        console.error("Invalid response from server:", res.data);
        toast.error(
          "Server returned invalid payment details. Please contact support.",
        );
        return;
      }

      const options = {
        key,
        amount,
        currency,
        name: "Hostel Hub",
        description: "Hostel Payment",
        order_id: orderId,
        handler: async (response) => {
          try {
            await axios.post(
              `${API_URL}/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                paymentId,
              },
              { headers: { Authorization: `Bearer ${token}` } },
            );

            toast.success("Payment successful!");
            fetchPayments();
          } catch (err) {
            console.error("Verification error:", err);
            toast.error(
              err.response?.data?.message || "Payment verification failed",
            );
          }
        },
        modal: {
          ondismiss: () => {
            console.log("Payment cancelled");
          },
        },
        prefill: {
          name: "Student",
          email: "student@hostel.com",
          contact: "9999999999",
        },
        theme: { color: "#008DDA" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment initiation error:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Could not initiate payment";
      toast.error(errorMessage);
    }
  };

  const handleCod = async (paymentId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_URL}/payment/select-cod`,
        { paymentId },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("COD selected — please pay at the hostel office");
      fetchPayments();
    } catch (err) {
      console.error("COD selection error:", err);
      toast.error(err.response?.data?.message || "Failed to select COD");
    }
  };

  const submitReason = async () => {
    if (!delayReason.trim()) return toast.error("Please enter a reason");
    if (delayReason.length < 10)
      return toast.error("Reason must be at least 10 characters");

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_URL}/payment/delay-reason`,
        { paymentId: showReasonModal, reason: delayReason },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("Reason submitted to Warden");
      setShowReasonModal(null);
      setDelayReason("");
      fetchPayments();
    } catch (err) {
      console.error("Delay reason submission error:", err);
      toast.error(err.response?.data?.message || "Failed to submit reason");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyles = (status, isOverdue) => {
    if (isOverdue) return "bg-red-100 text-red-600 border-red-200";
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-600 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-600 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-600 border-red-200";
      case "cancelled":
        return "bg-gray-100 text-gray-500 border-gray-200";
      case "refunded":
        return "bg-purple-100 text-purple-600 border-purple-200";
      default:
        return "bg-gray-100 text-gray-400 border-gray-200";
    }
  };

  const getStatusIcon = (status, isOverdue) => {
    if (isOverdue) return <AlertCircle size={18} />;
    switch (status) {
      case "completed":
        return <CheckCircle2 size={18} />;
      case "pending":
        return <Clock size={18} />;
      case "cancelled":
        return <X size={18} />;
      case "refunded":
        return <IndianRupee size={18} />;
      default:
        return <CreditCard size={18} />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const paidTotal = payments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingTotal = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const overdueTotal = payments
    .filter((p) => p.status === "pending" && new Date(p.dueDate) < new Date())
    .reduce((sum, p) => sum + p.amount, 0);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <CreditCard className="text-[#008DDA]" size={28} />
                My Payments
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Track deposits, monthly rents, and payment history
              </p>
            </div>

            <button
              onClick={() => setShowStats(!showStats)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <PieChart size={18} />
              {showStats ? "Hide" : "Show"} Statistics
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {showStats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Total Paid</p>
                <CheckCircle2 size={18} className="text-green-500" />
              </div>
              <p className="text-xl font-bold text-gray-800">
                ₹{paidTotal.toLocaleString()}
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Pending</p>
                <Clock size={18} className="text-yellow-500" />
              </div>
              <p className="text-xl font-bold text-gray-800">
                ₹{pendingTotal.toLocaleString()}
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Overdue</p>
                <AlertCircle size={18} className="text-red-500" />
              </div>
              <p className="text-xl font-bold text-gray-800">
                ₹{overdueTotal.toLocaleString()}
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Total Records</p>
                <FileText size={18} className="text-[#008DDA]" />
              </div>
              <p className="text-xl font-bold text-gray-800">
                {payments.length}
              </p>
            </div>
          </div>
        )}

        {/* Filters */}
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
                placeholder="Search by month or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposit</option>
              <option value="rent">Rent</option>
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Filter Summary */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Showing {filteredPayments.length} of {payments.length} payments
            </p>
            <button
              onClick={() => {
                setFilterType("all");
                setFilterStatus("all");
                setSearchTerm("");
              }}
              className="text-xs text-[#008DDA] hover:underline flex items-center gap-1"
            >
              <RefreshCw size={12} /> Clear Filters
            </button>
          </div>
        </div>

        {/* Payment List */}
        <div className="space-y-4">
          {filteredPayments.length > 0 ? (
            filteredPayments.map((p) => {
              const now = new Date();
              const dueDate = new Date(p.dueDate);
              const isOverdue =
                p.status === "pending" &&
                dueDate < now &&
                (!p.extensionDate || new Date(p.extensionDate) < now);

              const oneDayAfterDue = new Date(p.dueDate);
              oneDayAfterDue.setDate(oneDayAfterDue.getDate() + 1);
              const mustSubmitReason =
                isOverdue && now > oneDayAfterDue && !p.delayReason;

              const extensionActive =
                p.extensionDate && new Date(p.extensionDate) > now;

              return (
                <div
                  key={p._id}
                  className={`bg-white rounded-xl shadow-sm border transition-all hover:shadow-md overflow-hidden ${
                    isOverdue ? "border-red-200" : "border-gray-100"
                  }`}
                >
                  {/* Main Content */}
                  <div className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left Section - Icon and Details */}
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className={`p-3 rounded-lg ${getStatusStyles(p.status, isOverdue)}`}
                        >
                          {getStatusIcon(p.status, isOverdue)}
                        </div>

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                                p.type === "deposit"
                                  ? "bg-purple-100 text-purple-600"
                                  : "bg-blue-100 text-blue-600"
                              }`}
                            >
                              {p.type}
                            </span>
                            <span className="text-xs font-medium text-gray-600">
                              {p.forMonth}
                            </span>
                            {extensionActive && (
                              <span className="bg-blue-100 text-blue-600 px-2.5 py-1 rounded-full text-[10px] font-medium flex items-center gap-1">
                                <Hourglass size={12} /> Extended
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-gray-600 mb-1">
                            Due: {formatDate(p.dueDate)}
                            {p.paidAt && ` • Paid: ${formatDate(p.paidAt)}`}
                          </p>

                          {p.meta?.hasDeposit && (
                            <p className="text-xs text-[#008DDA] font-medium">
                              First Payment: Rent ₹{p.meta.rentAmount} + Deposit
                              ₹{p.meta.depositAmount}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Section - Amount and Actions */}
                      <div className="flex items-center gap-4 lg:gap-6">
                        <div className="text-right">
                          <p className="text-xs text-gray-500 mb-1">Amount</p>
                          <p className="text-xl font-bold text-gray-800">
                            ₹{p.amount.toLocaleString()}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <span
                            className={`px-3 py-1.5 rounded-full text-xs font-medium ${getStatusStyles(p.status, isOverdue)}`}
                          >
                            {isOverdue ? "Overdue" : p.status}
                          </span>

                          <button
                            onClick={() =>
                              setExpandedId(expandedId === p._id ? null : p._id)
                            }
                            className="text-xs text-gray-400 hover:text-[#008DDA] flex items-center gap-1"
                          >
                            {expandedId === p._id
                              ? "Show less"
                              : "View details"}
                            {expandedId === p._id ? (
                              <ChevronUp size={14} />
                            ) : (
                              <ChevronDown size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Actions - Only show for pending payments */}
                    {p.status === "pending" && (
                      <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handlePayOnline(p._id)}
                          className="px-4 py-2 bg-[#008DDA] text-white rounded-lg text-xs font-medium hover:bg-[#41C9E2] transition-colors flex items-center gap-2"
                        >
                          <CreditCard size={14} /> Pay Online
                        </button>

                        <button
                          onClick={() => handleCod(p._id)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors"
                        >
                          Pay by Cash (COD)
                        </button>

                        {mustSubmitReason && (
                          <button
                            onClick={() => setShowReasonModal(p._id)}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors flex items-center gap-2 ml-auto"
                          >
                            <AlertCircle size={14} /> Submit Delay Reason
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expanded Details */}
                  {expandedId === p._id && (
                    <div className="px-5 pb-5 pt-2 border-t border-gray-100 bg-gray-50/50">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Payment Details */}
                        <div>
                          <h4 className="text-xs font-medium text-gray-600 mb-2">
                            Payment Details
                          </h4>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Payment ID:</span>
                              <span className="font-medium text-gray-700">
                                {p._id.slice(-8)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Created:</span>
                              <span className="font-medium text-gray-700">
                                {formatDate(p.createdAt)}
                              </span>
                            </div>
                            {p.method && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Method:</span>
                                <span className="font-medium text-gray-700 uppercase">
                                  {p.method}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Messages */}
                        {(p.delayReason || p.extensionMessage) && (
                          <div>
                            <h4 className="text-xs font-medium text-gray-600 mb-2">
                              Messages
                            </h4>
                            <div className="space-y-2">
                              {p.delayReason && (
                                <div className="bg-white p-3 rounded-lg border border-gray-100">
                                  <p className="text-[10px] text-gray-400 mb-1">
                                    Your Reason:
                                  </p>
                                  <p className="text-sm text-gray-600 italic">
                                    "{p.delayReason}"
                                  </p>
                                </div>
                              )}
                              {p.extensionMessage && (
                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                  <p className="text-[10px] text-blue-500 mb-1">
                                    Warden's Response:
                                  </p>
                                  <p className="text-sm text-blue-700 italic">
                                    "{p.extensionMessage}"
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                No Payments Found
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                {payments.length === 0
                  ? "Payment records will appear here once you have a room booking."
                  : "No payments match your current filters."}
              </p>
              {payments.length > 0 && (
                <button
                  onClick={() => {
                    setFilterType("all");
                    setFilterStatus("all");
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

        {/* Payment Schedule Info */}
        <div className="mt-8 bg-[#F7EEDD]/30 rounded-xl p-6 border border-[#F7EEDD]">
          <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Info size={18} className="text-[#008DDA]" /> Payment Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <Clock size={16} className="text-[#008DDA] mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Due Date</p>
                <p className="text-xs text-gray-500">
                  Payments are due on the 5th of each month
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="text-[#008DDA] mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Late Payment</p>
                <p className="text-xs text-gray-500">
                  ₹100 fine after 3 days delay
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <HelpCircle size={16} className="text-[#008DDA] mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Need Help?</p>
                <p className="text-xs text-gray-500">
                  Contact accounts office for assistance
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delay Reason Modal */}
      {showReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">
                Submit Delay Reason
              </h2>
              <button
                onClick={() => {
                  setShowReasonModal(null);
                  setDelayReason("");
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-gray-500 mb-4">
              Your payment is overdue. Please provide a reason for the delay.
              The warden will review your request.
            </p>

            <textarea
              value={delayReason}
              onChange={(e) => setDelayReason(e.target.value)}
              placeholder="Enter your reason here..."
              rows="4"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm resize-none mb-4"
              maxLength="200"
            />

            <p className="text-[10px] text-gray-400 mb-4 text-right">
              {delayReason.length}/200 characters
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReasonModal(null);
                  setDelayReason("");
                }}
                className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitReason}
                disabled={submitting || !delayReason.trim()}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <MiniLoader size="sm" color="white" />
                ) : (
                  <>
                    <Send size={16} /> Submit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPayments;
