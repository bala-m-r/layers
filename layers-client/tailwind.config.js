/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          royal: "#4169E1", // Royal Blue - Core Brand
          dark: "#1E3A8A",  // Deep Blue - Hover/Active
          light: "#E0E7FF", // Light Indigo - Backgrounds/Accents
          surface: "#F0F4FF", // Very light blue for surfaces
        },
        accent: {
          red: "#FF4D4D", // Vibrant Red - Actions/Notifications
          amber: "#F59E0B", // Warning/Stars
          emerald: "#10B981", // Success
        },
        background: {
          default: "#F8FAFC", // Cool Gray 50 - Main Background
          paper: "#FFFFFF",   // White - Cards/Modals
          subtle: "#F1F5F9",  // Slate 100 - Secondary Background
        },
        text: {
          primary: "#0F172A", // Slate 900 - Headings
          secondary: "#475569", // Slate 600 - Body
          muted: "#94A3B8", // Slate 400 - Captions
          light: "#FFFFFF", // White text
        },
        border: {
          light: "#E2E8F0", // Slate 200
          focus: "#4169E1", // Brand Color
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Outfit", "Inter", "sans-serif"], // For headings if we add Outfit, otherwise fall back to Inter
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'card': '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.025)',
        'floating': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        'glow': '0 0 15px rgba(65, 105, 225, 0.3)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
};
