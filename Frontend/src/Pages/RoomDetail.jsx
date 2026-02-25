import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Hotel,
  CheckCircle,
  ArrowLeft,
  Wifi,
  ShieldCheck,
  Tv,
  Wind,
  Calendar,
  Users,
  Info,
  Sparkles,
  IndianRupee,
  MapPin,
  Share2,
  Heart,
  Bed,
  AirVent,
  Zap,
  Waves,
  AlertCircle,
  X,
  Coffee,
  Sun,
  Moon,
  Phone,
  Mail,
  Clock,
  Award,
  Star,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useSocket } from "../Context/SocketContext";
import Loader, { MiniLoader } from "../Components/Loader";

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(null);
  const [requesting, setRequesting] = useState(false);
  const [showDurationModal, setShowDurationModal] = useState(false);
  const [stayMonths, setStayMonths] = useState(3);
  const [checkInDate, setCheckInDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [fullscreenGallery, setFullscreenGallery] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const fetchRoom = async () => {
    try {
      const res = await axios.get(`${API_URL}/room/getRoom/${id}`);
      const roomData = res.data.room;
      setRoom(roomData);
      if (roomData.Image && roomData.Image.length > 0 && !activeImg) {
        setActiveImg(roomData.Image[0]);
      }
    } catch (err) {
      console.error("Error fetching room:", err);
      toast.error("Could not load room details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoom();
  }, [id]);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_update", fetchRoom);
    return () => socket.off("room_update", fetchRoom);
  }, [socket, id]);

  const handleBookingRequest = () => {
    setShowDurationModal(true);
  };

  const handleSubmitBooking = async () => {
    try {
      if (stayMonths < 1 || stayMonths > 48) {
        toast.error("Stay duration must be between 1 and 48 months");
        return;
      }

      setRequesting(true);
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_URL}/booking/request`,
        {
          roomId: id,
          stayMonths: parseInt(stayMonths),
          checkIn: new Date(checkInDate),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setShowDurationModal(false);
      toast.success("Interest logged! Our curator will review your profile.", {
        duration: 4000,
        icon: "✨",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to submit booking request",
      );
    } finally {
      setRequesting(false);
    }
  };

  const handlePrevImage = () => {
    if (room?.Image?.length) {
      const newIndex =
        galleryIndex === 0 ? room.Image.length - 1 : galleryIndex - 1;
      setGalleryIndex(newIndex);
      setActiveImg(room.Image[newIndex]);
    }
  };

  const handleNextImage = () => {
    if (room?.Image?.length) {
      const newIndex =
        galleryIndex === room.Image.length - 1 ? 0 : galleryIndex + 1;
      setGalleryIndex(newIndex);
      setActiveImg(room.Image[newIndex]);
    }
  };

  if (loading) return <Loader />;

  if (!room)
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-2xl md:rounded-3xl p-8 md:p-12 shadow-xl text-center max-w-lg border border-gray-100">
          <div className="w-20 h-20 md:w-24 md:h-24 bg-[#008DDA]/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Hotel className="text-[#008DDA]" size={40} />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
            Room Not Found
          </h2>
          <p className="text-sm md:text-base text-gray-500 mb-8">
            The room you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate("/rooms")}
            className="bg-[#008DDA] text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-medium text-sm hover:bg-[#41C9E2] transition-all inline-flex items-center gap-2"
          >
            <ArrowLeft size={18} /> Back to Rooms
          </button>
        </div>
      </div>
    );

  const isAvailable =
    room.status === "available" && room.occupiedBeds < room.capacity;

  const amenities = [
    {
      icon: <Wifi size={20} />,
      label: "High-Speed WiFi",
      desc: "Unlimited 100 Mbps",
    },
    {
      icon: <AirVent size={20} />,
      label: room.acType === "AC" ? "Air Conditioned" : "Natural Ventilation",
      desc: room.acType === "AC" ? "24/7 Cooling" : "Fresh Air Circulation",
    },
    {
      icon: <Zap size={20} />,
      label: "Power Backup",
      desc: "24/7 Electricity",
    },
    {
      icon: <Waves size={20} />,
      label: "RO Water",
      desc: "Purified Drinking Water",
    },
    {
      icon: <ShieldCheck size={20} />,
      label: "Security",
      desc: "CCTV & Security Guard",
    },
    {
      icon: <Bed size={20} />,
      label: "Premium Bedding",
      desc: "Comfortable Mattress",
    },
    {
      icon: <Coffee size={20} />,
      label: "Mess Facility",
      desc: "Healthy Meals",
    },
    {
      icon: <Sun size={20} />,
      label: "Natural Light",
      desc: "Large Windows",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Gallery Section */}
      <div
        className={`relative ${fullscreenGallery ? "fixed inset-0 z-50 bg-black" : "h-[50vh] md:h-[70vh]"} w-full overflow-hidden transition-all`}
      >
        <img
          src={
            activeImg ||
            room.Image?.[0] ||
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=1200"
          }
          alt={`Room ${room.roomNo}`}
          className="w-full h-full object-cover"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>

        {/* Top Controls */}
        <div className="absolute top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 flex justify-between items-center">
          <button
            onClick={() =>
              fullscreenGallery ? setFullscreenGallery(false) : navigate(-1)
            }
            className="w-10 h-10 md:w-12 md:h-12 bg-black/30 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-black/50 transition-all"
          >
            {fullscreenGallery ? <X size={20} /> : <ArrowLeft size={20} />}
          </button>

          <div className="flex gap-2">
            {!fullscreenGallery && (
              <>
                <button
                  onClick={() => setFullscreenGallery(true)}
                  className="w-10 h-10 md:w-12 md:h-12 bg-black/30 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-black/50 transition-all"
                >
                  <Maximize2 size={20} />
                </button>
                <button className="w-10 h-10 md:w-12 md:h-12 bg-black/30 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-black/50 transition-all">
                  <Share2 size={20} />
                </button>
                <button className="w-10 h-10 md:w-12 md:h-12 bg-black/30 backdrop-blur-md rounded-xl flex items-center justify-center text-white hover:bg-black/50 transition-all">
                  <Heart size={20} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Gallery Navigation */}
        {fullscreenGallery && (
          <>
            <button
              onClick={handlePrevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={handleNextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
            >
              <ChevronRight size={24} />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm">
              {galleryIndex + 1} / {room.Image?.length || 1}
            </div>
          </>
        )}

        {/* Hero Info */}
        {!fullscreenGallery && (
          <div className="absolute bottom-6 left-4 right-4 md:bottom-10 md:left-10 md:right-10">
            <div className="max-w-7xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-[#008DDA] px-3 py-1.5 md:px-4 md:py-2 rounded-full text-white text-[10px] md:text-xs font-medium mb-3 md:mb-4">
                <Sparkles size={12} /> Premium Room
              </div>
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2">
                Room {room.roomNo}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-white/80 text-xs md:text-sm">
                <span className="flex items-center gap-1.5">
                  <MapPin size={16} className="text-[#41C9E2]" /> Block A, Floor{" "}
                  {room.floorNo || 2}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users size={16} className="text-[#41C9E2]" /> {room.capacity}{" "}
                  Persons
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Thumbnail Strip */}
        {room.Image && room.Image.length > 1 && !fullscreenGallery && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2 px-4 py-2 bg-black/40 backdrop-blur-md rounded-full max-w-[90vw] overflow-x-auto scrollbar-hide">
            {room.Image.map((img, i) => (
              <button
                key={i}
                onClick={() => {
                  setActiveImg(img);
                  setGalleryIndex(i);
                }}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                  activeImg === img
                    ? "border-[#008DDA] scale-105"
                    : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-12">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-8 md:space-y-12">
            {/* Overview */}
            <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Info size={20} className="text-[#008DDA]" /> Room Overview
              </h2>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                {room.description ||
                  "Experience comfortable living in our premium rooms. Each room is designed keeping student needs in mind with modern furniture, ample storage, and a conducive environment for studying."}
              </p>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-[#41C9E2]" /> Amenities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {amenities.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-[#ACE2E1]/20 rounded-lg flex items-center justify-center text-[#008DDA] shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-800">
                        {item.label}
                      </h4>
                      <p className="text-[10px] text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rules & Policies */}
            <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-sm">
              <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-4">
                House Rules
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <Moon size={18} className="text-[#008DDA]" />
                  <span className="text-xs md:text-sm text-gray-600">
                    Quiet hours: 10 PM - 7 AM
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <Users size={18} className="text-[#008DDA]" />
                  <span className="text-xs md:text-sm text-gray-600">
                    No guests after 9 PM
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <ShieldCheck size={18} className="text-[#008DDA]" />
                  <span className="text-xs md:text-sm text-gray-600">
                    ID required at entry
                  </span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <Coffee size={18} className="text-[#008DDA]" />
                  <span className="text-xs md:text-sm text-gray-600">
                    No smoking or alcohol
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-lg sticky top-24">
              {/* Price */}
              <div className="mb-6">
                <p className="text-xs text-gray-500 mb-1">Starting from</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl md:text-4xl font-bold text-gray-800">
                    ₹{room.rent}
                  </span>
                  <span className="text-xs text-gray-500">/month</span>
                </div>
              </div>

              {/* Status */}
              <div
                className={`p-4 rounded-xl mb-6 ${
                  room.status === "available" ? "bg-green-50" : "bg-red-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      room.status === "available"
                        ? "bg-green-500 animate-pulse"
                        : "bg-red-500"
                    }`}
                  ></div>
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        room.status === "available"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {room.status === "available"
                        ? "Available Now"
                        : "Currently Unavailable"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {room.occupiedBeds} of {room.capacity} beds booked
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-xs text-gray-500">Room Type</span>
                  <span className="text-sm font-medium text-gray-800">
                    {room.roomType}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-xs text-gray-500">AC Type</span>
                  <span className="text-sm font-medium text-gray-800">
                    {room.acType}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-xs text-gray-500">Floor No.</span>
                  <span className="text-sm font-medium text-gray-800">
                    {room.floorNo || 2}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-xs text-gray-500">Available Beds</span>
                  <span className="text-sm font-medium text-gray-800">
                    {room.capacity - room.occupiedBeds} left
                  </span>
                </div>
              </div>

              {/* Book Button */}
              <button
                disabled={!isAvailable || requesting}
                onClick={handleBookingRequest}
                className={`w-full py-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                  isAvailable && !requesting
                    ? "bg-[#008DDA] hover:bg-[#41C9E2] text-white shadow-lg shadow-[#008DDA]/30"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                {requesting ? (
                  <MiniLoader size="sm" color="white" />
                ) : isAvailable ? (
                  <>
                    <CheckCircle size={18} /> Book Now
                  </>
                ) : room.status === "occupied" ? (
                  "Fully Booked"
                ) : (
                  "Not Available"
                )}
              </button>

              {/* Contact Info */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <p className="text-[10px] uppercase tracking-wider text-gray-400 mb-3">
                  Need help?
                </p>
                <div className="flex items-center gap-4 text-xs">
                  <a
                    href="tel:+1234567890"
                    className="flex items-center gap-1.5 text-gray-600 hover:text-[#008DDA]"
                  >
                    <Phone size={14} /> Call
                  </a>
                  <a
                    href="mailto:info@hostelhub.com"
                    className="flex items-center gap-1.5 text-gray-600 hover:text-[#008DDA]"
                  >
                    <Mail size={14} /> Email
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showDurationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">
                Confirm Booking
              </h2>
              <button
                onClick={() => setShowDurationModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Check-in Date */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm"
                />
              </div>

              {/* Stay Duration */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">
                  Duration: {stayMonths} {stayMonths === 1 ? "Month" : "Months"}
                </label>
                <input
                  type="range"
                  min="1"
                  max="48"
                  value={stayMonths}
                  onChange={(e) => setStayMonths(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#008DDA]"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>1 Month</span>
                  <span>48 Months</span>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="bg-gray-50 p-5 rounded-xl">
                <p className="text-xs font-medium text-gray-600 mb-3">
                  Payment Summary
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Monthly Rent</span>
                    <span className="font-medium">₹{room.rent}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Security Deposit</span>
                    <span className="font-medium">₹{room.rent}</span>
                  </div>
                  <div className="border-t border-gray-200 my-2 pt-2">
                    <div className="flex justify-between font-bold">
                      <span>Total (First Month)</span>
                      <span className="text-[#008DDA]">
                        ₹{(room.rent * 2).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 mt-2">
                      *Deposit will be refunded at checkout
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDurationModal(false)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitBooking}
                  disabled={requesting}
                  className="flex-1 py-3 bg-[#008DDA] text-white rounded-xl text-sm font-medium hover:bg-[#41C9E2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {requesting ? (
                    <MiniLoader size="sm" color="white" />
                  ) : (
                    "Confirm & Pay"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetail;
