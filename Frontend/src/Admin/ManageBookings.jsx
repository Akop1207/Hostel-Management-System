import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Hotel,
  Users,
  ArrowLeft,
  PlusCircle,
  Calendar,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  Bed,
  IndianRupee,
  Mail,
  Phone,
  X,
  Search,
  ChevronDown,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../Context/SocketContext";
import Loader from "../Components/Loader";

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState("all");
  const [formMode, setFormMode] = useState("create"); // 'create' or 'approve'
  const [approvingBookingId, setApprovingBookingId] = useState(null);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const socket = useSocket();

  const [form, setForm] = useState({
    studentId: "",
    roomId: "",
    bedNumber: 1,
    checkIn: "",
    checkOut: "",
    stayMonths: 1,
    depositAdjustedTo: "none",
    notes: "",
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const [bookingsRes, roomsRes, studentsRes] = await Promise.all([
        axios.get(`${API_URL}/booking/all`, { headers }),
        axios.get(`${API_URL}/room/getRoom`),
        axios.get(`${API_URL}/booking/available-students`, { headers }),
      ]);
      setBookings(bookingsRes.data.bookings);
      setRooms(roomsRes.data.rooms.filter((r) => r.status !== "occupied"));
      setStudents(studentsRes.data.students);
    } catch (err) {
      toast.error("Failed to load data");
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
    socket.on("room_update", fetchData);
    return () => {
      socket.off("booking_update", fetchData);
      socket.off("room_update", fetchData);
    };
  }, [socket]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formMode === "approve") {
      await handleApproveBooking(approvingBookingId);
    } else {
      setSubmitting(true);
      try {
        const token = localStorage.getItem("token");
        await axios.post(`${API_URL}/booking/create`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Room assigned successfully!");
        setShowForm(false);
        setForm({
          studentId: "",
          roomId: "",
          bedNumber: 1,
          checkIn: "",
          checkOut: "",
          stayMonths: 1,
          depositAdjustedTo: "none",
          notes: "",
        });
        fetchData();
      } catch (err) {
        toast.error(err.response?.data?.message || "Assignment failed");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/booking/status/${id}`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success(`Booking ${status}`);
      fetchData();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleApproveBooking = async (id) => {
    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");
      await axios.post(`${API_URL}/booking/approve/${id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Booking approved successfully!");
      setShowForm(false);
      setForm({
        studentId: "",
        roomId: "",
        bedNumber: 1,
        checkIn: "",
        checkOut: "",
        stayMonths: 1,
        depositAdjustedTo: "none",
        notes: "",
      });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Approval failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectBooking = async (id) => {
    if (
      !window.confirm(
        "Reject this booking request? The student will be notified.",
      )
    )
      return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_URL}/booking/reject/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success("Booking rejected");
      fetchData();
    } catch (err) {
      toast.error("Rejection failed");
    }
  };

  const selectedRoom = rooms.find((r) => r._id === form.roomId);

  const filteredBookings =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-600";
      case "confirmed":
        return "bg-blue-100 text-[#008DDA]";
      case "pending":
        return "bg-orange-100 text-orange-600";
      case "completed":
        return "bg-gray-100 text-gray-600";
      case "cancelled":
        return "bg-red-100 text-red-600";
      default:
        return "bg-gray-100 text-gray-500";
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-[#008DDA] font-black uppercase text-[10px] tracking-widest mb-4 transition-all group"
          >
            <ArrowLeft
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
            />{" "}
            Dashboard
          </button>
          <h1 className="text-4xl font-black text-gray-800 uppercase tracking-tighter">
            Room Assignments
          </h1>
          <p className="text-gray-400 font-medium">
            Assign rooms, manage occupancy, and track stay duration.
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-[#008DDA] hover:bg-[#41C9E2] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-xl shadow-[#008DDA]/20 flex items-center gap-2"
          >
            <PlusCircle size={18} /> Assign Room
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm mb-10 w-fit overflow-x-auto">
        {[
          "all",
          "pending",
          "confirmed",
          "active",
          "completed",
          "cancelled",
        ].map((s) => {
          const count =
            s === "all"
              ? bookings.length
              : bookings.filter((b) => b.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2 ${
                filter === s
                  ? "bg-[#008DDA] text-white shadow-lg shadow-[#008DDA]/20"
                  : "text-gray-400 hover:text-[#41C9E2]"
              }`}
            >
              {s}{" "}
              {s === "pending" && count > 0 && (
                <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-[8px] font-black">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Assignment Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="bg-[#008DDA] p-8 text-white flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter">
                  {formMode === "approve"
                    ? "Approve Booking Request"
                    : "Assign Room"}
                </h2>
                <p className="text-white/60 font-medium text-sm">
                  {formMode === "approve"
                    ? "Review and confirm the booking details"
                    : "Create a new room assignment for a student"}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowForm(false);
                  setFormMode("create");
                }}
                className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all"
              >
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Student
                  </label>
                  <select
                    value={form.studentId}
                    onChange={(e) =>
                      setForm({ ...form, studentId: e.target.value })
                    }
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700"
                  >
                    <option value="">Select student...</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} — {s.email}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Room
                  </label>
                  <select
                    value={form.roomId}
                    onChange={(e) =>
                      setForm({ ...form, roomId: e.target.value })
                    }
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700"
                  >
                    <option value="">Select room...</option>
                    {rooms.map((r) => (
                      <option key={r._id} value={r._id}>
                        Room {r.roomNo} — {r.roomType} • ₹{r.rent}/mo • (
                        {r.occupiedBeds}/{r.capacity} beds)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedRoom && (
                <div className="bg-[#ACE2E1]/20 border border-[#ACE2E1]/30 rounded-2xl p-5">
                  <p className="text-xs font-bold text-[#008DDA]">
                    Room {selectedRoom.roomNo} — {selectedRoom.roomType} •{" "}
                    {selectedRoom.acType} • ₹{selectedRoom.rent}/month
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Beds: {selectedRoom.occupiedBeds}/{selectedRoom.capacity}{" "}
                    occupied
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Bed Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={selectedRoom?.capacity || 10}
                    value={form.bedNumber}
                    onChange={(e) =>
                      setForm({ ...form, bedNumber: parseInt(e.target.value) })
                    }
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Check-In
                  </label>
                  <input
                    type="date"
                    value={form.checkIn}
                    onChange={(e) =>
                      setForm({ ...form, checkIn: e.target.value })
                    }
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                    Stay Duration (months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={form.stayMonths}
                    onChange={(e) => {
                      const months = parseInt(e.target.value) || 1;
                      let checkout = "";
                      if (form.checkIn) {
                        const d = new Date(form.checkIn);
                        d.setMonth(d.getMonth() + months);
                        checkout = d.toISOString().split("T")[0];
                      }
                      setForm({
                        ...form,
                        stayMonths: months,
                        checkOut: checkout,
                      });
                    }}
                    required
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700"
                  />
                </div>
              </div>

              {form.checkOut && (
                <p className="text-xs font-bold text-gray-500">
                  Auto-calculated checkout:{" "}
                  <span className="text-[#008DDA]">{form.checkOut}</span>
                </p>
              )}

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                  Deposit Handling
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: "none", label: "Standard Deposit" },
                    {
                      value: "last_month_rent",
                      label: "Adjust Into Last Month",
                    },
                    { value: "paid_separately", label: "Paid Separately" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, depositAdjustedTo: opt.value })
                      }
                      className={`py-4 rounded-2xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${
                        form.depositAdjustedTo === opt.value
                          ? "bg-[#008DDA] border-[#008DDA] text-white"
                          : "bg-gray-50 border-gray-100 text-gray-400 hover:bg-gray-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                  Notes
                </label>
                <textarea
                  rows="2"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#41C9E2] outline-none font-bold text-gray-700 resize-none"
                  placeholder="Any additional notes..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white py-5 rounded-3xl font-black uppercase tracking-widest text-sm shadow-2xl shadow-[#008DDA]/20 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {submitting ? (
                  "Assigning..."
                ) : (
                  <>
                    <Bed size={20} /> Confirm Assignment
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bookings List */}
      <div className="grid grid-cols-1 gap-6">
        {filteredBookings.length > 0 ? (
          filteredBookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden hover:shadow-2xl transition-all"
            >
              <div className="flex flex-col md:flex-row">
                <div className="md:w-64 p-8 bg-gray-50/50 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-gray-100">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white shadow-sm border border-gray-100 flex items-center justify-center text-[#008DDA] font-black text-xl mb-3">
                    {b.student?.name?.charAt(0)}
                  </div>
                  <p className="font-black text-gray-800 text-center">
                    {b.student?.name}
                  </p>
                  <p className="text-[10px] font-bold text-gray-400 text-center truncate max-w-full">
                    {b.student?.email}
                  </p>
                  <span
                    className={`mt-3 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusColor(b.status)}`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="flex-1 p-8">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-black text-gray-800">
                        Room {b.room?.roomNo} — Bed #{b.bedNumber}
                      </h3>
                      <p className="text-xs text-gray-400 font-bold">
                        {b.room?.roomType} • ₹{b.monthlyRent}/mo •{" "}
                        {b.stayMonths} months
                      </p>
                    </div>
                    <p className="text-xs text-gray-300 font-bold">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-[9px] font-black uppercase text-gray-400">
                        Check-In
                      </p>
                      <p className="font-bold text-gray-700 text-sm">
                        {new Date(b.checkIn).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-[9px] font-black uppercase text-gray-400">
                        Check-Out
                      </p>
                      <p className="font-bold text-gray-700 text-sm">
                        {new Date(b.checkOut).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-[9px] font-black uppercase text-gray-400">
                        Deposit
                      </p>
                      <p className="font-bold text-gray-700 text-sm">
                        ₹{b.depositAmount} ({b.depositStatus})
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-[9px] font-black uppercase text-gray-400">
                        Deposit Mode
                      </p>
                      <p className="font-bold text-gray-700 text-sm">
                        {b.depositAdjustedTo?.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                  {(b.status === "pending" ||
                    b.status === "confirmed" ||
                    b.status === "active") && (
                    <div className="flex gap-3 pt-4 border-t border-gray-50">
                      {b.status === "pending" && (
                        <>
                          <button
                            onClick={() => {
                              setFormMode("approve");
                              setApprovingBookingId(b._id);
                              setForm({
                                studentId: b.student._id,
                                roomId: b.room._id,
                                bedNumber: 1,
                                checkIn: b.checkIn.split("T")[0],
                                checkOut: b.checkOut.split("T")[0],
                                stayMonths: b.stayMonths,
                                depositAdjustedTo: "none",
                                notes: `Request approval for ${b.student.name}`,
                              });
                              setShowForm(true);
                            }}
                            className="px-5 py-2.5 bg-green-100 text-green-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectBooking(b._id)}
                            className="px-5 py-2.5 bg-red-100 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === "confirmed" && (
                        <button
                          onClick={() => handleStatusUpdate(b._id, "active")}
                          className="px-5 py-2.5 bg-green-100 text-green-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all"
                        >
                          Activate
                        </button>
                      )}
                      <button
                        onClick={() => handleStatusUpdate(b._id, "completed")}
                        className="px-5 py-2.5 bg-gray-100 text-gray-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-500 hover:text-white transition-all"
                      >
                        Complete
                      </button>
                      {b.status !== "pending" && (
                        <button
                          onClick={() => {
                            if (window.confirm("Cancel this booking?"))
                              handleStatusUpdate(b._id, "cancelled");
                          }}
                          className="px-5 py-2.5 bg-red-100 text-red-500 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-[4rem] shadow-xl p-20 text-center border border-gray-100">
            <Hotel className="mx-auto text-gray-100 mb-6" size={80} />
            <h3 className="text-3xl font-black text-gray-800 uppercase tracking-tighter mb-2">
              No Assignments
            </h3>
            <p className="text-gray-400 font-medium">
              No bookings found for this filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBookings;
