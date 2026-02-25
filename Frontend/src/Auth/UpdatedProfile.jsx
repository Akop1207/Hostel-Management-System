import React, { useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  User,
  Mail,
  Phone,
  Upload,
  ArrowLeft,
  Save,
  X,
  Camera,
  MapPin,
  Users,
  AlertTriangle,
  Check,
  Home,
  Briefcase,
  Globe,
  ChevronRight,
  Loader,
  Eye,
  EyeOff,
  Shield,
  Heart,
  Calendar,
} from "lucide-react";
import { toast } from "react-hot-toast";

const UpdateProfile = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phoneNo: user?.phoneNo || "",
    emergencyContact: user?.emergencyContact || "",
    address: {
      street: user?.address?.street || "",
      city: user?.address?.city || "",
      state: user?.address?.state || "",
      pincode: user?.address?.pincode || "",
      country: user?.address?.country || "India",
    },
    guardian: {
      name: user?.guardian?.name || "",
      relation: user?.guardian?.relation || "",
      phone: user?.guardian?.phone || "",
    },
  });

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate phone numbers
    if (formData.phoneNo && !/^\d{10}$/.test(formData.phoneNo)) {
      toast.error("Phone number must be 10 digits");
      setLoading(false);
      return;
    }
    if (
      formData.emergencyContact &&
      !/^\d{10}$/.test(formData.emergencyContact)
    ) {
      toast.error("Emergency contact must be 10 digits");
      setLoading(false);
      return;
    }
    if (formData.guardian.phone && !/^\d{10}$/.test(formData.guardian.phone)) {
      toast.error("Guardian phone must be 10 digits");
      setLoading(false);
      return;
    }

    const data = new FormData();
    data.append("phoneNo", formData.phoneNo);
    data.append("emergencyContact", formData.emergencyContact);
    data.append("address", JSON.stringify(formData.address));
    data.append("guardian", JSON.stringify(formData.guardian));
    if (image) data.append("image", image);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`${API_URL}/user/update-profile`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });
      setUser(res.data.user);
      toast.success("Profile updated successfully!");
      navigate("/profile");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const tabs = [
    {
      id: "personal",
      label: "Personal",
      icon: <User size={16} />,
      description: "Contact information",
    },
    {
      id: "address",
      label: "Address",
      icon: <MapPin size={16} />,
      description: "Residential details",
    },
    {
      id: "guardian",
      label: "Guardian",
      icon: <Users size={16} />,
      description: "Emergency contact",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8 lg:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#008DDA] font-medium mb-6 transition-colors group"
        >
          <ArrowLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Back to Profile
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-2xl md:rounded-3xl shadow-lg overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#008DDA] to-[#41C9E2] px-6 py-8 md:p-10 text-white relative">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              Edit Profile
            </h1>
            <p className="text-sm text-white/80 max-w-md">
              Update your personal information, address, and guardian details
            </p>
            <User
              className="absolute right-8 top-1/2 -translate-y-1/2 opacity-10 hidden md:block"
              size={100}
            />
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-6 md:p-8 lg:p-10 space-y-8"
          >
            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100">
              <div className="relative group">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-gray-100 overflow-hidden shadow-md">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : user.image ? (
                    <img
                      src={
                        user.image.startsWith("http")
                          ? user.image
                          : `${API_URL}/${user.image}`
                      }
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#008DDA] to-[#41C9E2] flex items-center justify-center text-white font-bold text-2xl">
                      {getInitials(user.name)}
                    </div>
                  )}
                </div>

                {/* Camera Button */}
                <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#008DDA] text-white rounded-xl flex items-center justify-center cursor-pointer hover:bg-[#41C9E2] transition-colors shadow-lg border-4 border-white">
                  <Camera size={18} />
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
              </div>

              <div className="text-center sm:text-left">
                <h3 className="text-lg font-bold text-gray-800">{user.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{user.email}</p>
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1 justify-center sm:justify-start">
                  <Shield size={14} className="text-[#008DDA]" />
                  Profile picture should be clear and recent
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 p-1 bg-gray-50 rounded-xl">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex flex-col items-center py-3 px-2 rounded-lg text-xs font-medium transition-all min-w-[80px] ${
                    activeTab === tab.id
                      ? "bg-white text-[#008DDA] shadow-sm"
                      : "text-gray-500 hover:text-[#41C9E2]"
                  }`}
                >
                  <span className="mb-1">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Form Sections */}
            <div className="space-y-6">
              {/* Personal Tab */}
              {activeTab === "personal" && (
                <div className="space-y-5 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Email Address{" "}
                      <span className="text-gray-400">(cannot be changed)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Mail size={18} />
                      </span>
                      <input
                        type="email"
                        value={user.email}
                        disabled
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Phone Number{" "}
                      <span className="text-gray-400">(10 digits)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Phone size={18} />
                      </span>
                      <input
                        type="tel"
                        value={formData.phoneNo}
                        onChange={(e) =>
                          setFormData({ ...formData, phoneNo: e.target.value })
                        }
                        placeholder="Enter 10-digit mobile number"
                        maxLength="10"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Emergency Contact{" "}
                      <span className="text-gray-400">(10 digits)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <AlertTriangle size={18} />
                      </span>
                      <input
                        type="tel"
                        value={formData.emergencyContact}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            emergencyContact: e.target.value,
                          })
                        }
                        placeholder="Emergency contact number"
                        maxLength="10"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      This number will be used in case of emergencies
                    </p>
                  </div>
                </div>
              )}

              {/* Address Tab */}
              {activeTab === "address" && (
                <div className="space-y-5 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={formData.address.street}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          address: {
                            ...formData.address,
                            street: e.target.value,
                          },
                        })
                      }
                      placeholder="House number, Street, Locality"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        value={formData.address.city}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            address: {
                              ...formData.address,
                              city: e.target.value,
                            },
                          })
                        }
                        placeholder="City"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">
                        State
                      </label>
                      <input
                        type="text"
                        value={formData.address.state}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            address: {
                              ...formData.address,
                              state: e.target.value,
                            },
                          })
                        }
                        placeholder="State"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">
                        Pincode
                      </label>
                      <input
                        type="text"
                        value={formData.address.pincode}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            address: {
                              ...formData.address,
                              pincode: e.target.value,
                            },
                          })
                        }
                        placeholder="PIN code"
                        maxLength="6"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        value={formData.address.country}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            address: {
                              ...formData.address,
                              country: e.target.value,
                            },
                          })
                        }
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Guardian Tab */}
              {activeTab === "guardian" && (
                <div className="space-y-5 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Guardian's Full Name
                    </label>
                    <input
                      type="text"
                      value={formData.guardian.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          guardian: {
                            ...formData.guardian,
                            name: e.target.value,
                          },
                        })
                      }
                      placeholder="Parent or guardian's full name"
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Relation
                    </label>
                    <select
                      value={formData.guardian.relation}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          guardian: {
                            ...formData.guardian,
                            relation: e.target.value,
                          },
                        })
                      }
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                    >
                      <option value="">Select relation</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Uncle">Uncle</option>
                      <option value="Aunt">Aunt</option>
                      <option value="Grandfather">Grandfather</option>
                      <option value="Grandmother">Grandmother</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Guardian's Phone Number
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Phone size={18} />
                      </span>
                      <input
                        type="tel"
                        value={formData.guardian.phone}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            guardian: {
                              ...formData.guardian,
                              phone: e.target.value,
                            },
                          })
                        }
                        placeholder="10-digit mobile number"
                        maxLength="10"
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#008DDA]/20 focus:border-[#008DDA] outline-none text-gray-700"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="flex-1 px-6 py-3 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-2 order-2 sm:order-1"
              >
                <X size={18} /> Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-[2] px-6 py-3 bg-[#008DDA] hover:bg-[#41C9E2] text-white rounded-xl font-medium text-sm shadow-lg shadow-[#008DDA]/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed order-1 sm:order-2"
              >
                {loading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} /> Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">
            Your information is securely stored and only shared with authorized
            personnel
          </p>
        </div>
      </div>
    </div>
  );
};

export default UpdateProfile;
