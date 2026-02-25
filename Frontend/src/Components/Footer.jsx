import React from "react";
import {
  Hotel,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  Heart,
  Shield,
  Clock,
  Award,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { to: "/", label: "Home" },
    { to: "/rooms", label: "Find Rooms" },
    { to: "/my-booking", label: "My Bookings" },
    { to: "/profile", label: "Profile" },
  ];

  const supportLinks = [
    { to: "/help", label: "Help Center" },
    { to: "/terms", label: "Terms of Service" },
    { to: "/privacy", label: "Privacy Policy" },
    { to: "/faq", label: "FAQ" },
  ];

  const socialLinks = [
    {
      icon: Instagram,
      href: "#",
      label: "Instagram",
      color: "hover:bg-pink-500",
    },
    {
      icon: Facebook,
      href: "#",
      label: "Facebook",
      color: "hover:bg-blue-600",
    },
    { icon: Twitter, href: "#", label: "Twitter", color: "hover:bg-sky-500" },
  ];

  const features = [
    { icon: Shield, text: "Secure Payments" },
    { icon: Clock, text: "24/7 Support" },
    { icon: Award, text: "Verified Rooms" },
  ];

  return (
    <footer className="bg-white border-t border-gray-100 pt-12 md:pt-16 pb-6 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10 lg:gap-12 mb-10 md:mb-12">
          {/* Brand Section */}
          <div className="space-y-4 md:space-y-5">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 md:w-10 md:h-10 bg-[#008DDA] rounded-xl flex items-center justify-center text-white group-hover:rotate-6 transition-transform">
                <Hotel size={20} className="md:w-6 md:h-6" />
              </div>
              <span className="text-lg md:text-xl font-bold text-gray-800">
                Hostel<span className="text-[#008DDA]">Hub</span>
              </span>
            </Link>

            <p className="text-sm text-gray-500 leading-relaxed">
              Premium student living redefined. We provide safe, comfortable,
              and modern accommodation for the next generation of leaders.
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-3 pt-2">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg"
                >
                  <feature.icon size={14} className="text-[#008DDA]" />
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>

            {/* Social Links */}
            <div className="flex gap-2 pt-2">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-[#008DDA] hover:text-white transition-all duration-300"
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#008DDA] mb-4 md:mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, i) => (
                <li key={i}>
                  <Link
                    to={link.to}
                    className="text-sm text-gray-500 hover:text-[#008DDA] transition-colors flex items-center gap-1.5 group"
                  >
                    <ChevronRight
                      size={14}
                      className="text-gray-400 group-hover:text-[#008DDA] group-hover:translate-x-1 transition-all"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#008DDA] mb-4 md:mb-5">
              Support
            </h4>
            <ul className="space-y-3">
              {supportLinks.map((link, i) => (
                <li key={i}>
                  <Link
                    to={link.to}
                    className="text-sm text-gray-500 hover:text-[#008DDA] transition-colors flex items-center gap-1.5 group"
                  >
                    <ChevronRight
                      size={14}
                      className="text-gray-400 group-hover:text-[#008DDA] group-hover:translate-x-1 transition-all"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#008DDA] mb-4 md:mb-5">
              Contact Us
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-sm text-gray-500">
                <MapPin size={18} className="text-[#008DDA] shrink-0 mt-0.5" />
                <span>123 Tech Campus, Innovation Drive, CA 90210</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-500">
                <Phone size={18} className="text-[#008DDA] shrink-0" />
                <a
                  href="tel:+15550001234"
                  className="hover:text-[#008DDA] transition-colors"
                >
                  +1 (555) 000-1234
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-500">
                <Mail size={18} className="text-[#008DDA] shrink-0" />
                <a
                  href="mailto:hello@hostelhub.com"
                  className="hover:text-[#008DDA] transition-colors"
                >
                  hello@hostelhub.com
                </a>
              </li>
            </ul>

            {/* Newsletter (Optional) */}
            <div className="mt-5">
              <p className="text-xs font-medium text-gray-400 mb-2">
                Subscribe to updates
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-[#008DDA]"
                />
                <button className="px-4 py-2 bg-[#008DDA] text-white text-sm font-medium rounded-lg hover:bg-[#41C9E2] transition-colors">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 md:pt-8 border-t border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-400 order-2 md:order-1">
              © {currentYear} Hostel Hub. All rights reserved. Made with{" "}
              <Heart size={12} className="inline text-red-500 mx-0.5" /> for
              students
            </p>

            <div className="flex flex-wrap justify-center gap-4 md:gap-6 order-1 md:order-2">
              <a
                href="#"
                className="text-xs text-gray-400 hover:text-[#008DDA] transition-colors"
              >
                Status
              </a>
              <a
                href="#"
                className="text-xs text-gray-400 hover:text-[#008DDA] transition-colors"
              >
                Security
              </a>
              <a
                href="#"
                className="text-xs text-gray-400 hover:text-[#008DDA] transition-colors"
              >
                Feedback
              </a>
              <a
                href="#"
                className="text-xs text-gray-400 hover:text-[#008DDA] transition-colors"
              >
                Sitemap
              </a>
            </div>
          </div>

          {/* Payment Methods (Optional) */}
          <div className="flex justify-center md:justify-end items-center gap-3 mt-4">
            <span className="text-xs text-gray-300">We Accept:</span>
            <div className="flex gap-2">
              <div className="w-8 h-5 bg-gray-100 rounded text-[8px] flex items-center justify-center text-gray-400">
                VISA
              </div>
              <div className="w-8 h-5 bg-gray-100 rounded text-[8px] flex items-center justify-center text-gray-400">
                MC
              </div>
              <div className="w-8 h-5 bg-gray-100 rounded text-[8px] flex items-center justify-center text-gray-400">
                UPI
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
