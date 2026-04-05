// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fff9e6",
          100: "#fff0cc",
          200: "#ffe099",
          300: "#ffd166",
          400: "#ffc233",
          500: "#ffb300",
          600: "#cc8f00",
          700: "#996b00",
          800: "#664700",
          900: "#332400",
        },
        amber: {
          50: "#fff9e6",
          100: "#fff0cc",
          200: "#ffe099",
          300: "#ffd166",
          400: "#ffc233",
          500: "#ffb300",
          600: "#cc8f00",
          700: "#996b00",
          800: "#664700",
          900: "#332400",
        },
      },
      fontFamily: {
        sans: ["K2D", "Sarabun", "sans-serif"],
      },
    },
  },
  plugins: [],
};
