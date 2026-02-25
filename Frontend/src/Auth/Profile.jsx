import React, { useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Edit,
  ArrowLeft,
  LogOut,
  CheckCircle,
  MapPin,
  Users,
  AlertTriangle,
  Globe,
  Award,
  BookOpen,
  Clock,
  CreditCard,
  Bell,
  Copy,
  Check,
  X,
  ChevronRight,
  Home,
  Briefcase,
  FileText,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "react-hot-toast";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const [showEmail, setShowEmail] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  if (!user) return null;

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const hasAddress = user.address && (user.address.street || user.address.city);
  const hasGuardian =
    user.guardian && (user.guardian.name || user.guardian.phone);

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Get initials for avatar
  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const stats = [
    { label: "Bookings", value: "3", icon: <BookOpen size={18} /> },
    { label: "Complaints", value: "1", icon: <AlertTriangle size={18} /> },
    { label: "Notices", value: "12", icon: <Bell size={18} /> },
    { label: "Payments", value: "5", icon: <CreditCard size={18} /> },
  ];

  const quickActions = [
    {
      to: "/my-booking",
      label: "My Bookings",
      icon: <BookOpen size={16} />,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      to: "/complaints",
      label: "Raise Complaint",
      icon: <AlertTriangle size={16} />,
      color: "bg-orange-50 text-orange-600",
    },
    {
      to: "/notifications",
      label: "Notifications",
      icon: <Bell size={16} />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      to: "/my-payments",
      label: "Payments",
      icon: <CreditCard size={16} />,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link
            to={user.role === "student" ? "/" : "/dashboard"}
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#008DDA] font-medium transition-colors"
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </Link>
        </div>

        {/* Main Profile Card */}
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-lg overflow-hidden border border-gray-100">
          {/* Cover Photo */}
          <div className="relative h-32 md:h-40 bg-gradient-to-r from-[#008DDA] to-[#41C9E2]">
            {/* Profile Picture */}
            <div className="absolute -bottom-12 left-6 md:left-10">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl md:rounded-2xl bg-white p-1 shadow-xl overflow-hidden">
                  {user.image ? (
                    <img
                      src={
                        user.image.startsWith("http")
                          ? user.image
                          : `${API_URL}/${user.image}`
                      }
                      alt={user.name}
                      className="w-full h-full object-cover rounded-lg md:rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#008DDA] to-[#41C9E2] flex items-center justify-center text-white font-bold text-xl md:text-2xl rounded-lg md:rounded-xl">
                      {getInitials(user.name)}
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
              </div>
            </div>

            {/* Edit Profile Button (Desktop) */}
            <div className="absolute bottom-4 right-6 hidden md:block">
              <Link
                to="/update-profile"
                className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
              >
                <Edit size={16} /> Edit Profile
              </Link>
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-14 md:pt-16 p-6 md:p-8 lg:p-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                  {user.name}
                </h1>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.role === "student"
                        ? "bg-[#ACE2E1] text-[#008DDA]"
                        : "bg-[#008DDA] text-white"
                    }`}
                  >
                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                  </span>
                  <span className="flex items-center gap-1 text-green-600 text-xs font-medium bg-green-50 px-3 py-1 rounded-full">
                    <CheckCircle size={14} /> Verified Account
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar size={14} /> Joined {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>

              {/* Mobile Edit Button */}
              <div className="md:hidden w-full">
                <Link
                  to="/update-profile"
                  className="w-full bg-[#008DDA] text-white px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all"
                >
                  <Edit size={16} /> Edit Profile
                </Link>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="bg-gray-50 p-4 rounded-xl border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400">{stat.icon}</span>
                    <span className="text-lg md:text-xl font-bold text-gray-800">
                      {stat.value}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
              {/* Left Column - Personal Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Personal Information */}
                <div className="bg-gray-50 rounded-xl md:rounded-2xl p-5 md:p-6">
                  <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <User size={18} className="text-[#008DDA]" /> Personal
                    Information
                  </h3>
                  <div className="space-y-4">
                    {/* Email */}
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#008DDA]/10 rounded-lg flex items-center justify-center">
                          <Mail size={16} className="text-[#008DDA]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Email Address</p>
                          <p className="text-sm font-medium text-gray-800">
                            {showEmail
                              ? user.email
                              : user.email.replace(/(.{3})(.*)(?=@)/, "$1***")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowEmail(!showEmail)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          {showEmail ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button
                          onClick={() => handleCopy(user.email, "email")}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors relative"
                        >
                          {copiedField === "email" ? (
                            <Check size={16} className="text-green-500" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#008DDA]/10 rounded-lg flex items-center justify-center">
                          <Phone size={16} className="text-[#008DDA]" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Phone Number</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.phoneNo
                              ? showPhone
                                ? user.phoneNo
                                : `****${user.phoneNo.slice(-4)}`
                              : "Not added"}
                          </p>
                        </div>
                      </div>
                      {user.phoneNo && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setShowPhone(!showPhone)}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            {showPhone ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                          <button
                            onClick={() => handleCopy(user.phoneNo, "phone")}
                            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            {copiedField === "phone" ? (
                              <Check size={16} className="text-green-500" />
                            ) : (
                              <Copy size={16} />
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Emergency Contact */}
                    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                      <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center">
                        <AlertTriangle size={16} className="text-red-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">
                          Emergency Contact
                        </p>
                        <p className="text-sm font-medium text-gray-800">
                          {user.emergencyContact || "Not added yet"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div className="bg-gray-50 rounded-xl md:rounded-2xl p-5 md:p-6">
                  <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <MapPin size={18} className="text-[#008DDA]" /> Home Address
                  </h3>
                  {hasAddress ? (
                    <div className="grid grid-cols-2 gap-4">
                      {user.address.street && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Street</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.address.street}
                          </p>
                        </div>
                      )}
                      {user.address.city && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">City</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.address.city}
                          </p>
                        </div>
                      )}
                      {user.address.state && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">State</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.address.state}
                          </p>
                        </div>
                      )}
                      {user.address.pincode && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Pincode</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.address.pincode}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <MapPin
                        size={32}
                        className="mx-auto text-gray-300 mb-2"
                      />
                      <p className="text-sm text-gray-500 mb-3">
                        No address added yet
                      </p>
                      <Link
                        to="/update-profile"
                        className="text-[#008DDA] text-sm font-medium hover:underline inline-flex items-center gap-1"
                      >
                        Add Address <ChevronRight size={16} />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Guardian Section */}
                <div className="bg-gray-50 rounded-xl md:rounded-2xl p-5 md:p-6">
                  <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Users size={18} className="text-[#008DDA]" /> Guardian
                    Details
                  </h3>
                  {hasGuardian ? (
                    <div className="grid grid-cols-2 gap-4">
                      {user.guardian.name && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Name</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.guardian.name}
                          </p>
                        </div>
                      )}
                      {user.guardian.relation && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Relation</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.guardian.relation}
                          </p>
                        </div>
                      )}
                      {user.guardian.phone && (
                        <div className="p-3 bg-white rounded-lg border border-gray-100">
                          <p className="text-xs text-gray-500 mb-1">Phone</p>
                          <p className="text-sm font-medium text-gray-800">
                            {user.guardian.phone}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Users size={32} className="mx-auto text-gray-300 mb-2" />
                      <p className="text-sm text-gray-500 mb-3">
                        No guardian details yet
                      </p>
                      <Link
                        to="/update-profile"
                        className="text-[#008DDA] text-sm font-medium hover:underline inline-flex items-center gap-1"
                      >
                        Add Guardian <ChevronRight size={16} />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column - Quick Actions & Tips */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <div className="bg-gray-50 rounded-xl md:rounded-2xl p-5 md:p-6">
                  <h3 className="text-sm font-bold text-gray-800 mb-4">
                    Quick Actions
                  </h3>
                  <div className="space-y-2">
                    {quickActions.map((action, i) => (
                      <Link
                        key={i}
                        to={action.to}
                        className={`flex items-center justify-between p-3 rounded-lg transition-all hover:shadow-sm ${action.color}`}
                      >
                        <div className="flex items-center gap-3">
                          <span>{action.icon}</span>
                          <span className="text-xs font-medium">
                            {action.label}
                          </span>
                        </div>
                        <ChevronRight size={14} />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Account Status */}
                <div className="bg-gray-50 rounded-xl md:rounded-2xl p-5 md:p-6">
                  <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Shield size={18} className="text-[#008DDA]" /> Account
                    Status
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                      <span className="text-xs text-gray-500">Membership</span>
                      <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                      <span className="text-xs text-gray-500">Role</span>
                      <span className="text-xs font-medium capitalize text-[#008DDA]">
                        {user.role}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-100">
                      <span className="text-xs text-gray-500">
                        Member Since
                      </span>
                      <span className="text-xs font-medium text-gray-800">
                        {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-[#F7EEDD]/30 rounded-xl md:rounded-2xl p-5 md:p-6 border border-[#F7EEDD]">
                  <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <Award size={18} className="text-[#008DDA]" /> Hostel Tips
                  </h3>
                  <ul className="space-y-2">
                    <li className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="w-1 h-1 bg-[#008DDA] rounded-full mt-1.5"></span>
                      Keep your profile updated for warden communications
                    </li>
                    <li className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="w-1 h-1 bg-[#008DDA] rounded-full mt-1.5"></span>
                      Add guardian info for emergency situations
                    </li>
                    <li className="text-xs text-gray-600 flex items-start gap-2">
                      <span className="w-1 h-1 bg-[#008DDA] rounded-full mt-1.5"></span>
                      Check notifications for rent reminders
                    </li>
                  </ul>
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium transition-all border border-red-100"
                >
                  <LogOut size={18} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
