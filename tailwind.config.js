/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#071426",
        ocean: "#123b68",
        mist: "#b8d2ef",
        cloud: "#e7edf5",
        slateblue: "#b9c3cf",
      },
      fontFamily: {
        sans: ['Inter', '"Segoe UI"', "Arial", "sans-serif"],
      },
      boxShadow: {
        glow: "0 18px 60px rgba(0, 0, 0, 0.22)",
      },
    },
  },
  plugins: [],
};
