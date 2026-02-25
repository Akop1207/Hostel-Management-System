import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Search,
  Hotel,
  Filter,
  ArrowRight,
  User,
  Users,
  IndianRupee,
  Sparkles,
  ShieldCheck,
  Wifi,
  Zap,
  Coffee,
  X,
  SlidersHorizontal,
  Grid3x3,
  List,
  ChevronDown,
  MapPin,
  Bed,
  Bath,
  Star,
  Clock,
} from "lucide-react";
import { useSocket } from "../Context/SocketContext";

const AllRoom = () => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterAC, setFilterAC] = useState("All");
  const [priceRange, setPriceRange] = useState([0, 20000]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/room/getRoom`);
      setRooms(res.data.rooms);
      setFilteredRooms(res.data.rooms);

      // Set max price range based on rooms
      const maxPrice = Math.max(...res.data.rooms.map((r) => r.rent));
      setPriceRange([0, maxPrice]);
    } catch (err) {
      console.error("Error fetching rooms:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.on("room_update", fetchRooms);
    return () => socket.off("room_update", fetchRooms);
  }, [socket]);

  useEffect(() => {
    let result = [...rooms];

    // Search filter
    if (searchTerm) {
      result = result.filter(
        (room) =>
          room.roomNo.toString().includes(searchTerm) ||
          room.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          room.roomType?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Room type filter
    if (filterType !== "All") {
      result = result.filter((room) => room.roomType === filterType);
    }

    // AC filter
    if (filterAC !== "All") {
      result = result.filter((room) => room.acType === filterAC);
    }

    // Price filter
    result = result.filter(
      (room) => room.rent >= priceRange[0] && room.rent <= priceRange[1],
    );

    // Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => a.rent - b.rent);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.rent - a.rent);
    } else if (sortBy === "availability") {
      result.sort(
        (a, b) => b.capacity - b.occupiedBeds - (a.capacity - a.occupiedBeds),
      );
    }

    setFilteredRooms(result);
  }, [searchTerm, filterType, filterAC, priceRange, sortBy, rooms]);

  const clearFilters = () => {
    setSearchTerm("");
    setFilterType("All");
    setFilterAC("All");
    setSortBy("default");
    const maxPrice = Math.max(...rooms.map((r) => r.rent));
    setPriceRange([0, maxPrice]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#008DDA] to-[#41C9E2] pt-16 md:pt-20 pb-32 md:pb-40 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-[#ACE2E1] rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-medium mb-4 md:mb-6 border border-white/30">
            <Sparkles size={16} className="text-[#ACE2E1]" />
            Premium Student Living
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6">
            Find Your Perfect
            <br />
            Hostel Room
          </h1>
          <p className="text-sm md:text-base text-white/80 max-w-2xl mx-auto">
            Discover comfortable, safe, and affordable accommodation designed
            specifically for students
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 md:-mt-24 relative z-20">
        <div className="bg-white rounded-xl md:rounded-2xl shadow-xl p-4 md:p-6">
          {/* Search Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search by room number, type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-sm"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors md:w-auto"
            >
              <SlidersHorizontal size={18} />
              Filters
              {(filterType !== "All" ||
                filterAC !== "All" ||
                sortBy !== "default") && (
                <span className="w-2 h-2 bg-[#008DDA] rounded-full"></span>
              )}
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Room Type Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    Room Type
                  </label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
                  >
                    <option value="All">All Types</option>
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Triple">Triple</option>
                  </select>
                </div>

                {/* AC Filter */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    AC Type
                  </label>
                  <select
                    value={filterAC}
                    onChange={(e) => setFilterAC(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
                  >
                    <option value="All">All</option>
                    <option value="AC">AC</option>
                    <option value="Non-AC">Non-AC</option>
                  </select>
                </div>

                {/* Price Range */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max={Math.max(...rooms.map((r) => r.rent))}
                      value={priceRange[0]}
                      onChange={(e) =>
                        setPriceRange([parseInt(e.target.value), priceRange[1]])
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#008DDA]"
                    />
                    <input
                      type="range"
                      min="0"
                      max={Math.max(...rooms.map((r) => r.rent))}
                      value={priceRange[1]}
                      onChange={(e) =>
                        setPriceRange([priceRange[0], parseInt(e.target.value)])
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#008DDA]"
                    />
                  </div>
                </div>
              </div>

              {/* Sort and View Options */}
              <div className="flex flex-col md:flex-row justify-between items-center mt-6 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-4 w-full md:w-auto mb-4 md:mb-0">
                  <span className="text-xs text-gray-500">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none"
                  >
                    <option value="default">Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="availability">Availability</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === "grid"
                        ? "bg-[#008DDA] text-white"
                        : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    <Grid3x3 size={18} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-lg transition-colors ${
                      viewMode === "list"
                        ? "bg-[#008DDA] text-white"
                        : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Filters */}
          {(filterType !== "All" || filterAC !== "All" || searchTerm) && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-xs text-gray-500">Active filters:</span>
              {filterType !== "All" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#008DDA]/10 text-[#008DDA] rounded-full text-xs font-medium">
                  {filterType}
                  <button onClick={() => setFilterType("All")}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {filterAC !== "All" && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#008DDA]/10 text-[#008DDA] rounded-full text-xs font-medium">
                  {filterAC}
                  <button onClick={() => setFilterAC("All")}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#008DDA]/10 text-[#008DDA] rounded-full text-xs font-medium">
                  "{searchTerm}"
                  <button onClick={() => setSearchTerm("")}>
                    <X size={12} />
                  </button>
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-xs text-gray-400 hover:text-[#008DDA] underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-medium text-gray-800">
            {filteredRooms.length}
          </span>{" "}
          rooms
          {filteredRooms.length !== rooms.length && (
            <>
              {" "}
              out of{" "}
              <span className="font-medium text-gray-800">{rooms.length}</span>
            </>
          )}
        </p>
      </div>

      {/* Room Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl h-96 animate-pulse shadow-sm"
              ></div>
            ))}
          </div>
        ) : filteredRooms.length > 0 ? (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }
          >
            {filteredRooms.map((room) => {
              const availableBeds = room.capacity - room.occupiedBeds;
              const occupancyPercent =
                (room.occupiedBeds / room.capacity) * 100;

              return viewMode === "grid" ? (
                // Grid View
                <Link
                  to={`/room/${room._id}`}
                  key={room._id}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={
                        room.Image?.[0] ||
                        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800"
                      }
                      alt={`Room ${room.roomNo}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />

                    {/* Price Tag */}
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-lg">
                      <span className="text-sm font-bold text-gray-800">
                        ₹{room.rent}
                      </span>
                      <span className="text-[10px] text-gray-500 ml-1">
                        /mo
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute bottom-3 left-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          room.status === "available"
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {room.status}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800">
                        Room {room.roomNo}
                      </h3>
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Star size={14} fill="currentColor" />
                        <span className="text-xs text-gray-600">4.5</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-500 mb-3 line-clamp-2 h-10">
                      {room.description ||
                        "Modern hostel room with all amenities"}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                      <span className="flex items-center gap-1">
                        <Users size={14} /> {room.capacity}{" "}
                        {room.capacity === 1 ? "Person" : "Persons"}
                      </span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span className="flex items-center gap-1 text-[#008DDA]">
                        <Zap size={14} /> {room.acType}
                      </span>
                    </div>

                    {/* Occupancy Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-500">Occupancy</span>
                        <span className="font-medium text-gray-700">
                          {room.occupiedBeds}/{room.capacity}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#008DDA] transition-all duration-300"
                          style={{ width: `${occupancyPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-sm font-medium text-gray-700">
                        {availableBeds > 0 ? (
                          <span className="text-green-600">
                            {availableBeds} bed{availableBeds !== 1 ? "s" : ""}{" "}
                            left
                          </span>
                        ) : (
                          <span className="text-red-600">Full</span>
                        )}
                      </span>
                      <span className="text-[#008DDA] text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                        View Details <ArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              ) : (
                // List View
                <Link
                  to={`/room/${room._id}`}
                  key={room._id}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 flex flex-col md:flex-row"
                >
                  <div className="md:w-64 h-48 md:h-auto relative">
                    <img
                      src={
                        room.Image?.[0] ||
                        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800"
                      }
                      alt={`Room ${room.roomNo}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-white/95 px-2 py-1 rounded-lg text-sm font-bold">
                      ₹{room.rent}/mo
                    </div>
                  </div>

                  <div className="flex-1 p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-800">
                          Room {room.roomNo}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {room.roomType} • {room.acType}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${
                          room.status === "available"
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {room.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 mb-4">
                      {room.description ||
                        "Modern hostel room with all amenities"}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="flex items-center gap-1 text-gray-600">
                        <Users size={16} /> {room.occupiedBeds}/{room.capacity}{" "}
                        beds
                      </span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <MapPin size={16} /> Floor {room.floorNo || 2}
                      </span>
                      <span className="text-[#008DDA] font-medium flex items-center gap-1 ml-auto">
                        View Details <ArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              No Rooms Found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your filters or search criteria
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-[#008DDA] text-white rounded-lg text-sm font-medium hover:bg-[#41C9E2] transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllRoom;
