import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Hotel,
  CheckCircle,
  ArrowRight,
  Star,
  Bed,
  CreditCard,
  Bell,
  MessageSquare,
  Search,
  Shield,
  Wifi,
  Coffee,
  Users,
  Clock,
  MapPin,
  Calendar,
} from "lucide-react";
import { useAuth } from "../Context/AuthContext";
import { useSocket } from "../Context/SocketContext";

const Home = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);
  const { user } = useAuth();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const [roomsRes, notifRes] = await Promise.all([
          axios.get(`${API_URL}/room/getRoom`),
          axios
            .get(`${API_URL}/notification/my`, {
              headers: { Authorization: `Bearer ${token}` },
            })
            .catch(() => ({ data: { unreadCount: 0 } })),
        ]);
        setRooms(roomsRes.data.rooms.slice(0, 4));
        setUnread(notifRes.data.unreadCount || 0);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_update", () => {
      axios
        .get(`${API_URL}/room/getRoom`)
        .then((res) => setRooms(res.data.rooms.slice(0, 4)))
        .catch(() => {});
    });
    return () => socket.off("room_update");
  }, [socket]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#008DDA] to-[#41C9E2] rounded-3xl md:rounded-[3rem] p-6 md:p-12 lg:p-16 text-white mb-12 md:mb-16 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 md:w-64 md:h-64 bg-white/5 rounded-full -ml-24 -mb-24"></div>

        <div className="relative z-10 max-w-2xl">
          <p className="text-sm md:text-base font-semibold text-[#ACE2E1] mb-3 md:mb-4 flex items-center gap-2">
            <Calendar size={18} />
            Welcome back, {user?.name?.split(" ")[0] || "Student"}
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 leading-tight">
            Find Your Perfect <br />
            <span className="text-[#ACE2E1]">Hostel Room</span> Today
          </h1>
          <p className="text-base md:text-lg text-white/90 mb-6 md:mb-8 max-w-lg">
            Convenient, safe, and comfortable living spaces designed for
            students. Browse available rooms and book your stay in seconds.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/rooms"
              className="bg-white hover:bg-[#F7EEDD] text-[#008DDA] font-semibold py-3 md:py-4 px-6 md:px-8 rounded-2xl transition-all flex items-center gap-2 shadow-lg hover:shadow-xl active:scale-[0.98] text-sm md:text-base"
            >
              Browse Rooms <ArrowRight size={18} />
            </Link>
            <div className="flex items-center gap-3 text-sm font-medium">
              <span className="flex items-center gap-1.5 bg-white/20 px-3 md:px-4 py-2 rounded-full backdrop-blur-sm">
                <CheckCircle size={16} /> Verified
              </span>
              <span className="flex items-center gap-1.5 bg-white/20 px-3 md:px-4 py-2 rounded-full backdrop-blur-sm">
                <Shield size={16} /> Secure
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 lg:gap-5 mb-12 md:mb-16">
        {[
          {
            to: "/my-booking",
            label: "My Bookings",
            icon: <Bed size={22} />,
            color: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
            count: null,
          },
          {
            to: "/my-payments",
            label: "Payments",
            icon: <CreditCard size={22} />,
            color: "bg-blue-50 text-blue-600 hover:bg-blue-100",
            count: null,
          },
          {
            to: "/notifications",
            label: "Notifications",
            icon: <Bell size={22} />,
            color: "bg-orange-50 text-orange-600 hover:bg-orange-100",
            count: unread > 0 ? unread : null,
          },
          {
            to: "/complaints",
            label: "Complaints",
            icon: <MessageSquare size={22} />,
            color: "bg-purple-50 text-purple-600 hover:bg-purple-100",
            count: null,
          },
        ].map((action, i) => (
          <Link
            key={i}
            to={action.to}
            className={`${action.color} p-4 md:p-5 lg:p-6 rounded-2xl md:rounded-3xl transition-all group flex flex-col items-center text-center shadow-sm hover:shadow-md relative`}
          >
            {action.count && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {action.count}
              </span>
            )}
            <div className="mb-2 group-hover:scale-110 transition-transform">
              {action.icon}
            </div>
            <span className="text-xs md:text-sm font-semibold">
              {action.label}
            </span>
          </Link>
        ))}
      </div>

      {/* Featured Rooms */}
      <div className="mb-12 md:mb-16">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3 mb-6 md:mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
              Featured Rooms
            </h2>
            <p className="text-sm md:text-base text-gray-500 mt-1">
              Pick from our top-rated accommodations
            </p>
          </div>
          <Link
            to="/rooms"
            className="text-[#008DDA] font-semibold text-sm md:text-base flex items-center gap-1 hover:gap-2 transition-all"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl md:rounded-3xl h-72 md:h-80 animate-pulse shadow-md"
              ></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
            {rooms.map((room) => (
              <Link
                to={`/room/${room._id}`}
                key={room._id}
                className="group bg-white rounded-2xl md:rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="h-44 md:h-48 overflow-hidden relative">
                  <img
                    src={
                      room.Image && room.Image.length > 0
                        ? room.Image[0]
                        : "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800"
                    }
                    alt={`Room ${room.roomNo}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-xl text-sm font-bold text-[#008DDA] shadow-sm">
                    ₹{room.rent}/mo
                  </div>
                  {room.status === "available" && (
                    <div className="absolute bottom-3 left-3 bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      Available Now
                    </div>
                  )}
                </div>
                <div className="p-4 md:p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base md:text-lg font-bold text-gray-800">
                      Room {room.roomNo}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        room.status === "available"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {room.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                    {room.description ||
                      "Modern and comfortable hostel room with all amenities"}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Hotel size={14} /> {room.roomType || "Standard"}
                    </span>
                    <span className="flex items-center gap-1 text-[#008DDA]">
                      <Wifi size={14} /> {room.acType || "Non-AC"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={14} /> {room.occupiedBeds || 0}/
                      {room.capacity || 1} beds
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-12 md:mb-16">
        {[
          {
            icon: <Wifi size={24} />,
            title: "High-Speed WiFi",
            desc: "Stay connected 24/7",
          },
          {
            icon: <Coffee size={24} />,
            title: "Mess Facility",
            desc: "Healthy & tasty meals",
          },
          {
            icon: <Shield size={24} />,
            title: "24/7 Security",
            desc: "CCTV & security guard",
          },
          {
            icon: <Clock size={24} />,
            title: "Flexible Timing",
            desc: "No curfew restrictions",
          },
        ].map((feature, i) => (
          <div
            key={i}
            className="bg-white p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-[#008DDA]/10 text-[#008DDA] flex items-center justify-center mb-3">
              {feature.icon}
            </div>
            <h3 className="text-base md:text-lg font-bold text-gray-800 mb-1">
              {feature.title}
            </h3>
            <p className="text-sm text-gray-500">{feature.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
        {[
          {
            label: "Verified Students",
            value: "2,000+",
            icon: <Users size={28} />,
            color: "#008DDA",
          },
          {
            label: "Hostel Rooms",
            value: "150+",
            icon: <Hotel size={28} />,
            color: "#41C9E2",
          },
          {
            label: "Satisfaction Rate",
            value: "99%",
            icon: <Star size={28} />,
            color: "#ACE2E1",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white p-5 md:p-6 lg:p-8 rounded-2xl md:rounded-3xl shadow-md hover:shadow-lg transition-all border-l-4"
            style={{ borderLeftColor: stat.color }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm md:text-base text-gray-500 mb-1">
                  {stat.label}
                </p>
                <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800">
                  {stat.value}
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{
                  backgroundColor: stat.color + "20",
                  color: stat.color,
                }}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Banner */}
      <div className="mt-12 md:mt-16 bg-gradient-to-r from-[#008DDA] to-[#41C9E2] rounded-2xl md:rounded-3xl p-6 md:p-8 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl md:text-2xl font-bold mb-2">
              Ready to find your new home?
            </h3>
            <p className="text-white/90 text-sm md:text-base">
              Join thousands of students who found their perfect hostel room
            </p>
          </div>
          <Link
            to="/rooms"
            className="bg-white hover:bg-[#F7EEDD] text-[#008DDA] font-semibold py-3 px-6 md:px-8 rounded-xl flex items-center gap-2 shadow-lg transition-all whitespace-nowrap"
          >
            Get Started <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
