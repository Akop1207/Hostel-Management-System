import React, { useEffect, useState } from "react";

const Loader = () => {
  const [progress, setProgress] = useState(0);
  const loadingTexts = [
    "Finding Best Rooms",
    "Checking Availability",
    "Almost There",
    "Welcome to Hostel Hub",
  ];
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    // Progress animation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 30);

    // Text rotation
    const textInterval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % loadingTexts.length);
    }, 2000);

    return () => {
      clearInterval(interval);
      clearInterval(textInterval);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/90 backdrop-blur-sm">
      <div className="relative flex flex-col items-center">
        {/* Main Loader Container */}
        <div className="relative">
          {/* Outer Rotating Ring */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24">
            <div className="w-full h-full border-3 sm:border-4 border-[#ACE2E1] border-t-[#008DDA] rounded-full animate-spin"></div>
          </div>

          {/* Middle Pulsing Ring */}
          <div className="absolute inset-0 m-auto w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 border-2 border-[#41C9E2] rounded-full animate-ping opacity-20"></div>

          {/* Inner Static Circle with Logo */}
          <div className="absolute inset-0 m-auto w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-[#008DDA] to-[#41C9E2] rounded-xl flex items-center justify-center shadow-lg shadow-[#008DDA]/30">
            <span className="text-white font-bold text-sm sm:text-base md:text-lg">
              H
            </span>
          </div>

          {/* Progress Ring (Optional) */}
          <svg className="absolute inset-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="38%"
              fill="none"
              stroke="#008DDA"
              strokeWidth="2"
              strokeDasharray={`${progress * 2.4} 240`}
              className="opacity-30"
            />
          </svg>
        </div>

        {/* Loading Text with Animation */}
        <div className="mt-6 sm:mt-8 text-center">
          <p className="text-xs sm:text-sm font-medium text-gray-500 mb-2">
            {loadingTexts[textIndex]}
          </p>

          {/* Progress Bar */}
          <div className="w-40 sm:w-48 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#008DDA] to-[#41C9E2] rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Percentage */}
          <p className="text-[10px] sm:text-xs font-bold text-[#008DDA] mt-2">
            {progress}%
          </p>
        </div>

        {/* Brand Name */}
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.3em] text-gray-300">
            HOSTEL HUB
          </span>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-[#008DDA]/20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-3 h-3 bg-[#41C9E2]/20 rounded-full animate-pulse delay-300"></div>
        <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 bg-[#ACE2E1]/40 rounded-full animate-pulse delay-700"></div>
      </div>
    </div>
  );
};

// Alternative Minimal Loader (for small components)
export const MiniLoader = ({ size = "sm", color = "blue" }) => {
  const sizeClasses = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  const colorClasses = {
    blue: "border-[#ACE2E1] border-t-[#008DDA]",
    white: "border-white/30 border-t-white",
    gray: "border-gray-200 border-t-gray-600",
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-spin`}
      ></div>
    </div>
  );
};

// Skeleton Loader for Cards
export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
      <div className="h-48 bg-gray-200"></div>
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        <div className="h-3 bg-gray-200 rounded w-full"></div>
        <div className="flex gap-2">
          <div className="h-6 bg-gray-200 rounded w-16"></div>
          <div className="h-6 bg-gray-200 rounded w-16"></div>
        </div>
      </div>
    </div>
  );
};

// Text Line Skeleton
export const TextSkeleton = ({ lines = 3, className = "" }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="h-4 bg-gray-200 rounded animate-pulse"
          style={{ width: `${100 - i * 15}%` }}
        ></div>
      ))}
    </div>
  );
};

export default Loader;
