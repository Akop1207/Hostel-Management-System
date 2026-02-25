import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Hotel,
  Calendar,
  Clock,
  CheckCircle2,
  CreditCard,
  ArrowLeft,
  MapPin,
  Bed,
  IndianRupee,
  Info,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Zap,
  Waves,
  AirVent,
  ExternalLink,
  ChevronRight,
  Wallet,
  Wifi,
  Users,
  Home,
  Receipt,
  Bell,
  Gift,
  Download,
  Printer,
  Phone,
  Mail,
  MessageSquare,
  Star,
  TrendingUp,
  PieChart,
  Award,
  Coffee,
  Sun,
  Moon,
  Shield,
  Heart,
  BookOpen,
  AlertTriangle,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { useSocket } from "../Context/SocketContext";
import Loader, { MiniLoader } from "../Components/Loader";

const MyBooking = () => {
  const [booking, setBooking] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const [bookingRes, paymentsRes] = await Promise.all([
        axios.get(`${API_URL}/booking/my`, { headers }),
        axios.get(`${API_URL}/payment/my`, { headers }),
      ]);
      setBooking(bookingRes.data.booking);
      setPayments(paymentsRes.data.payments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("booking_update", fetchData);
    socket.on("payment_update", fetchData);
    return () => {
      socket.off("booking_update", fetchData);
      socket.off("payment_update", fetchData);
    };
  }, [socket]);

  const handlePayOnline = async (paymentId) => {
    try {
      setProcessingPayment(true);

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        toast.error("Payment gateway not loaded. Please refresh the page.");
        setProcessingPayment(false);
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
        setProcessingPayment(false);
        return;
      }

      const options = {
        key,
        amount,
        currency,
        name: "Hostel Hub",
        description: "Hostel Rent Payment",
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
            setShowPaymentModal(false);
            fetchData();
          } catch (err) {
            console.error("Verification error:", err);
            toast.error(
              err.response?.data?.message || "Payment verification failed",
            );
          } finally {
            setProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessingPayment(false);
            setShowPaymentModal(false);
          },
        },
        prefill: {
          name: booking?.user?.name || "Student",
          email: booking?.user?.email || "student@hostel.com",
          contact: booking?.user?.phoneNo || "9999999999",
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
      setProcessingPayment(false);
    }
  };

  const handleCod = async (paymentId) => {
    try {
      setProcessingPayment(true);
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_URL}/payment/select-cod`,
        { paymentId },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success("COD selected — pay at the hostel office");
      setShowPaymentModal(false);
      fetchData();
    } catch (err) {
      console.error("COD selection error:", err);
      toast.error(err.response?.data?.message || "Failed to select COD");
    } finally {
      setProcessingPayment(false);
    }
  };

  const getStatusStyles = (status, isOverdue) => {
    if (isOverdue) return "bg-red-50 text-red-600 border-red-100";
    switch (status) {
      case "completed":
        return "bg-green-50 text-green-600 border-green-100";
      case "pending":
        return "bg-yellow-50 text-yellow-600 border-yellow-100";
      case "failed":
        return "bg-red-50 text-red-600 border-red-100";
      case "cancelled":
        return "bg-gray-100 text-gray-500 border-gray-200";
      default:
        return "bg-gray-50 text-gray-400 border-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 size={16} />;
      case "pending":
        return <Clock size={16} />;
      case "failed":
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const calculateProgress = () => {
    if (!booking) return 0;
    const start = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);
    const now = new Date();
    const total = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  const getDaysRemaining = () => {
    if (!booking) return 0;
    const end = new Date(booking.checkOut);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (loading) return <Loader />;

  if (!booking)
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-8 md:p-12 text-center max-w-lg">
          <div className="w-20 h-20 bg-[#F7EEDD] rounded-xl flex items-center justify-center mx-auto mb-6 text-[#008DDA]">
            <Hotel size={40} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
            No Active Booking
          </h2>
          <p className="text-sm text-gray-500 mb-8">
            You haven't been assigned a room yet. Once our warden assigns your
            residential space, all details will appear here.
          </p>
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 bg-[#008DDA] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
          >
            Browse Rooms <ChevronRight size={16} />
          </Link>
        </div>
      </div>
    );

  const depositPayment = payments.find((p) => p.type === "deposit");
  const rentPayments = payments
    .filter((p) => p.type === "rent")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const totalPaid = payments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const daysRemaining = getDaysRemaining();
  const progressPercent = calculateProgress();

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
                <Home className="text-[#008DDA]" size={28} />
                My Residency
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage your room assignment and payment details
              </p>
            </div>
            <Link
              to={`/room/${booking.room?._id}`}
              className="flex items-center gap-2 text-[#008DDA] text-sm font-medium hover:underline"
            >
              View Room Details <ExternalLink size={16} />
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Room Number</p>
            <p className="text-xl font-bold text-gray-800">
              #{booking.room?.roomNo}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Bed Number</p>
            <p className="text-xl font-bold text-gray-800">
              {booking.bedNumber}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Monthly Rent</p>
            <p className="text-xl font-bold text-[#008DDA]">
              ₹{booking.monthlyRent}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500 mb-1">Status</p>
            <span
              className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                booking.status === "active"
                  ? "bg-green-100 text-green-600"
                  : "bg-yellow-100 text-yellow-600"
              }`}
            >
              {booking.status}
            </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Left Column - Room Details & Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Room Details Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-[#008DDA] to-[#41C9E2] px-6 py-4 text-white">
                <h2 className="text-lg font-bold">Room Assignment</h2>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Room Image */}
                  <div className="relative h-48 rounded-lg overflow-hidden">
                    <img
                      src={
                        booking.room?.Image?.[0] ||
                        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800"
                      }
                      alt={`Room ${booking.room?.roomNo}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-sm font-bold">
                      ₹{booking.monthlyRent}/mo
                    </div>
                  </div>

                  {/* Room Info */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Room Type</p>
                        <p className="font-medium text-gray-800">
                          {booking.room?.roomType}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">AC Type</p>
                        <p className="font-medium text-gray-800">
                          {booking.room?.acType}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Check-In</p>
                        <p className="font-medium text-gray-800">
                          {formatDate(booking.checkIn)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Check-Out</p>
                        <p className="font-medium text-gray-800">
                          {formatDate(booking.checkOut)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 mb-1">Duration</p>
                      <p className="font-medium text-gray-800">
                        {booking.stayMonths} Months
                      </p>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Stay Progress</span>
                        <span className="font-medium text-gray-700">
                          {daysRemaining} days remaining
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#008DDA] to-[#41C9E2] rounded-full"
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Amenities */}
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">
                    Amenities Included
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Wifi size={14} className="text-[#008DDA]" /> WiFi
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Zap size={14} className="text-[#008DDA]" /> Power Backup
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Waves size={14} className="text-[#008DDA]" /> RO Water
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Shield size={14} className="text-[#008DDA]" /> 24/7
                      Security
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Timeline */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-800">
                  Payment Timeline
                </h2>
                <Link
                  to="/my-payments"
                  className="text-xs text-[#008DDA] font-medium hover:underline flex items-center gap-1"
                >
                  View All <ChevronRight size={14} />
                </Link>
              </div>

              <div className="p-6 space-y-4">
                {rentPayments.map((payment) => {
                  const isOverdue =
                    payment.status === "pending" &&
                    new Date(payment.dueDate) < new Date();
                  return (
                    <div
                      key={payment._id}
                      className={`p-4 rounded-lg border transition-all ${
                        isOverdue
                          ? "border-red-200 bg-red-50/30"
                          : "border-gray-100 hover:shadow-md"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-lg ${
                              payment.status === "completed"
                                ? "bg-green-100 text-green-600"
                                : isOverdue
                                  ? "bg-red-100 text-red-600"
                                  : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {getStatusIcon(payment.status)}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-800">
                              {payment.forMonth}
                            </h3>
                            <p className="text-xs text-gray-500">
                              Due: {formatDate(payment.dueDate)}
                              {payment.paidAt &&
                                ` • Paid: ${formatDate(payment.paidAt)}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                          <span className="font-bold text-gray-800">
                            ₹{payment.amount}
                          </span>

                          {payment.status === "pending" && (
                            <button
                              onClick={() => {
                                setSelectedPayment(payment);
                                setShowPaymentModal(true);
                              }}
                              className="px-4 py-1.5 bg-[#008DDA] text-white rounded-lg text-xs font-medium hover:bg-[#41C9E2] transition-colors"
                            >
                              Pay Now
                            </button>
                          )}

                          {payment.status === "completed" && (
                            <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-[10px] font-medium">
                              Paid
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column - Financial Summary */}
          <div className="space-y-6">
            {/* Financial Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-[#008DDA] to-[#41C9E2] px-6 py-4 text-white">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Wallet size={18} /> Financial Summary
                </h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Deposit */}
                {depositPayment && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">
                        Security Deposit
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-[10px] font-medium ${
                          depositPayment.status === "completed"
                            ? "bg-green-100 text-green-600"
                            : "bg-yellow-100 text-yellow-600"
                        }`}
                      >
                        {depositPayment.status}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-gray-800 mb-2">
                      ₹{depositPayment.amount}
                    </p>

                    {depositPayment.status === "pending" && (
                      <button
                        onClick={() => {
                          setSelectedPayment(depositPayment);
                          setShowPaymentModal(true);
                        }}
                        className="w-full mt-2 px-4 py-2 bg-[#008DDA] text-white rounded-lg text-xs font-medium hover:bg-[#41C9E2] transition-colors"
                      >
                        Pay Deposit
                      </button>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Paid</span>
                    <span className="font-bold text-green-600">
                      ₹{totalPaid}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Pending</span>
                    <span className="font-bold text-orange-600">
                      ₹{totalPending}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-gray-700">Total Stay Cost</span>
                      <span className="font-bold text-gray-800">
                        ₹
                        {booking.monthlyRent * booking.stayMonths +
                          (depositPayment?.amount || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Schedule */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">
                  Upcoming Payments
                </h2>
              </div>
              <div className="p-4 space-y-3">
                {rentPayments
                  .filter((p) => p.status === "pending")
                  .slice(0, 3)
                  .map((payment) => (
                    <div
                      key={payment._id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="text-xs font-medium text-gray-600">
                          {payment.forMonth}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Due: {formatDate(payment.dueDate)}
                        </p>
                      </div>
                      <span className="font-bold text-gray-800">
                        ₹{payment.amount}
                      </span>
                    </div>
                  ))}
                {rentPayments.filter((p) => p.status === "pending").length ===
                  0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No pending payments
                  </p>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">
                  Quick Actions
                </h2>
              </div>
              <div className="p-4 space-y-2">
                <button
                  onClick={() => navigate("/complaints")}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Raise Complaint
                  </span>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
                <button
                  onClick={() => navigate("/my-payments")}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Payment History
                  </span>
                  <ChevronRight size={16} className="text-gray-400" />
                </button>
                <button
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700">
                    Print Statement
                  </span>
                  <Printer size={16} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Support Card */}
            <div className="bg-[#F7EEDD]/30 rounded-xl p-6 border border-[#F7EEDD]">
              <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                <MessageSquare size={18} className="text-[#008DDA]" /> Need
                Help?
              </h3>
              <p className="text-xs text-gray-600 mb-4">
                Our support team is available 24/7 to assist you with any
                issues.
              </p>
              <div className="space-y-2">
                <a
                  href="tel:+1234567890"
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#008DDA]"
                >
                  <Phone size={14} /> +1 (234) 567-890
                </a>
                <a
                  href="mailto:support@hostelhub.com"
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#008DDA]"
                >
                  <Mail size={14} /> support@hostelhub.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Complete Payment
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {selectedPayment.forMonth || "Security Deposit"} - ₹
              {selectedPayment.amount}
            </p>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => handlePayOnline(selectedPayment._id)}
                disabled={processingPayment}
                className="w-full px-4 py-3 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {processingPayment ? (
                  <MiniLoader size="sm" color="white" />
                ) : (
                  <>
                    <CreditCard size={18} /> Pay Online
                  </>
                )}
              </button>

              <button
                onClick={() => handleCod(selectedPayment._id)}
                disabled={processingPayment}
                className="w-full px-4 py-3 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Pay at Office (COD)
              </button>
            </div>

            <button
              onClick={() => {
                setShowPaymentModal(false);
                setSelectedPayment(null);
              }}
              className="w-full px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBooking;
