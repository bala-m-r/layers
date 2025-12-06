/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          royal: "#4169E1",
          powder: "#D0E6FD",
        },
        accent: {
          red: "#FF0000",
        },
        background: {
          bone: "#F1E4D1",
        },
      },
      fontFamily: {
        sans: ["Roboto", "Poppins", "Open Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
