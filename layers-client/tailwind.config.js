/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#005A9C", // Main brand color
          dark: "#003D6B",    // Darker shade for hover
          light: "#0073C7",   // Lighter shade
          soft: "#E6F2F9",    // Very light for backgrounds
          glow: "#005A9C",    // For glow effects
        },
        accent: {
          red: "#FF3B5C",     // Vibrant Gen Z red
          yellow: "#FFD700",  // Gold accent
          purple: "#9D4EDD",  // Purple accent
          green: "#00D9A5",   // Mint green
        },
        background: {
          default: "#FFFFFF", // Pure white
          paper: "#FAFAFA",   // Slight off-white
          subtle: "#F5F5F5",  // Light gray
        },
        text: {
          primary: "#005A9C", // Brand color for text
          secondary: "#666666", // Gray text
          muted: "#999999",    // Light gray
          light: "#FFFFFF",    // White text
        },
        border: {
          light: "#E0E0E0",
          focus: "#005A9C",
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Outfit", "Inter", "sans-serif"], // For headings if we add Outfit, otherwise fall back to Inter
        horizon: ["Horizon", "Outfit", "Inter", "sans-serif"], // Horizon font for brand name
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 90, 156, 0.08)',
        'card': '0 10px 30px -5px rgba(0, 90, 156, 0.1), 0 4px 6px -2px rgba(0, 90, 156, 0.05)',
        'floating': '0 20px 40px -10px rgba(0, 90, 156, 0.15), 0 10px 20px -5px rgba(0, 90, 156, 0.1)',
        'glow': '0 0 30px rgba(0, 90, 156, 0.4)',
        'glow-lg': '0 0 50px rgba(0, 90, 156, 0.5)',
        'neon': '0 0 20px rgba(0, 90, 156, 0.6), 0 0 40px rgba(0, 90, 156, 0.4)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 90, 156, 0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 90, 156, 0.6)' },
        },
        gradient: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'spin-slow': 'spin 3s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'gradient': 'gradient 8s ease infinite',
        'bounce-in': 'bounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'wiggle': 'wiggle 1s ease-in-out infinite',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
