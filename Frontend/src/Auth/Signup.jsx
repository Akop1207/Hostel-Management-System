import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { toast } from "react-hot-toast";
import {
  User,
  Mail,
  Lock,
  UserPlus,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Shield,
  ArrowRight,
  Hotel,
  Sparkles,
  Calendar,
  Home,
  Briefcase,
  Info,
} from "lucide-react";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNo: "",
    role: "student",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Validation states
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const { signup } = useAuth();
  const navigate = useNavigate();

  // Validation functions
  const validateName = (name) => {
    return name.length >= 2;
  };

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const validatePhone = (phone) => {
    const re = /^\d{10}$/;
    return re.test(phone);
  };

  const validateField = (name, value) => {
    switch (name) {
      case "name":
        return validateName(value) ? "" : "Name must be at least 2 characters";
      case "email":
        return validateEmail(value) ? "" : "Please enter a valid email address";
      case "password":
        return validatePassword(value)
          ? ""
          : "Password must be at least 6 characters";
      case "phoneNo":
        return validatePhone(value) ? "" : "Phone number must be 10 digits";
      default:
        return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Validate on change
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched({ ...touched, [name]: true });
    const error = validateField(name, formData[name]);
    setErrors({ ...errors, [name]: error });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key !== "role") {
        // role is from radio buttons
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });

    // Validate phone number
    if (!validatePhone(formData.phoneNo)) {
      newErrors.phoneNo = "Phone number must be 10 digits";
    }

    // Check terms agreement
    if (!agreeTerms) {
      toast.error("Please agree to the terms and conditions");
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Mark all fields as touched
      const allTouched = {};
      Object.keys(formData).forEach((key) => (allTouched[key] = true));
      setTouched(allTouched);
      return;
    }

    setLoading(true);
    const result = await signup(formData);
    setLoading(false);

    if (result.success) {
      toast.success("Registration successful! Please login.", {
        icon: "🎉",
        style: {
          borderRadius: "10px",
          background: "#008DDA",
          color: "#fff",
        },
      });
      navigate("/login");
    } else {
      toast.error(result.message || "Registration failed. Please try again.", {
        icon: "❌",
      });
    }
  };

  const passwordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, label: "No password" };

    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    const labels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
    return {
      strength: Math.min(strength, 4),
      label: labels[strength],
      color:
        strength <= 1
          ? "bg-red-500"
          : strength === 2
            ? "bg-yellow-500"
            : "bg-green-500",
    };
  };

  const strength = passwordStrength();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#008DDA]/5 to-[#41C9E2]/5 flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-lg">
        {/* Logo/Brand */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 bg-[#008DDA] rounded-lg flex items-center justify-center text-white group-hover:rotate-6 transition-transform shadow-md">
              <Hotel size={22} />
            </div>
            <span className="text-xl font-bold text-gray-800">
              Hostel<span className="text-[#008DDA]">Hub</span>
            </span>
          </Link>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#008DDA] to-[#41C9E2] px-6 py-5 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold mb-1">Create Account 🎓</h1>
                <p className="text-xs text-white/80">
                  Join the Hostel Hub community
                </p>
              </div>
              <UserPlus size={28} className="text-white/30" />
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-9 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#41C9E2] focus:border-transparent outline-none transition-all text-sm ${
                    touched.name && errors.name
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder="John Doe"
                  required
                />
              </div>
              {touched.name && errors.name && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-9 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#41C9E2] focus:border-transparent outline-none transition-all text-sm ${
                    touched.email && errors.email
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder="name@example.com"
                  required
                />
              </div>
              {touched.email && errors.email && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.email}
                </p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  name="phoneNo"
                  value={formData.phoneNo}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength="10"
                  className={`block w-full pl-9 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#41C9E2] focus:border-transparent outline-none transition-all text-sm ${
                    touched.phoneNo && errors.phoneNo
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder="1234567890"
                  required
                />
              </div>
              {touched.phoneNo && errors.phoneNo && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.phoneNo}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`block w-full pl-9 pr-9 py-2.5 border rounded-lg focus:ring-2 focus:ring-[#41C9E2] focus:border-transparent outline-none transition-all text-sm ${
                    touched.password && errors.password
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200"
                  }`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${strength.color} transition-all duration-300`}
                        style={{ width: `${(strength.strength + 1) * 20}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-medium text-gray-600">
                      {strength.label}
                    </span>
                  </div>
                </div>
              )}

              {touched.password && errors.password && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password}
                </p>
              )}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">
                I am a...
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    label: "Student",
                    value: "student",
                    icon: <Home size={16} />,
                  },
                  {
                    label: "Warden",
                    value: "warden",
                    icon: <Briefcase size={16} />,
                  },
                ].map((roleOption) => (
                  <button
                    key={roleOption.value}
                    type="button"
                    onClick={() =>
                      setFormData({ ...formData, role: roleOption.value })
                    }
                    className={`py-2.5 px-3 rounded-lg border-2 transition-all text-xs font-medium flex items-center justify-center gap-2 ${
                      formData.role === roleOption.value
                        ? "border-[#008DDA] bg-[#008DDA]/5 text-[#008DDA]"
                        : "border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    {roleOption.icon}
                    {roleOption.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Terms Agreement */}
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#008DDA] focus:ring-[#008DDA] mt-0.5"
              />
              <span className="text-xs text-gray-500">
                I agree to the{" "}
                <a href="#" className="text-[#008DDA] hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-[#008DDA] hover:underline">
                  Privacy Policy
                </a>
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !agreeTerms}
              className="w-full bg-[#008DDA] hover:bg-[#41C9E2] text-white font-semibold py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-lg shadow-[#008DDA]/30"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Account
                </>
              )}
            </button>

            {/* Security Notice */}
            <div className="flex items-center gap-2 p-2.5 bg-blue-50 rounded-lg border border-blue-100">
              <Shield size={14} className="text-[#008DDA]" />
              <p className="text-[10px] text-gray-600">
                Your information is secure. We'll never share your details.
              </p>
            </div>
          </form>
        </div>

        {/* Login Link */}
        <p className="text-center mt-4 text-xs text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-[#008DDA] font-semibold hover:underline inline-flex items-center gap-1"
          >
            Log in here <ArrowRight size={12} />
          </Link>
        </p>

        {/* Footer */}
        <p className="text-center mt-4 text-[10px] text-gray-400">
          © 2026 Hostel Hub. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Signup;
