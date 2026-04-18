/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080c08",
        parchment: "#e0e0d0",
        mist: "#c8c8b8",
        orchid: "#b8a8d8",
        signal: "#f06414",
      },
      fontFamily: {
        display: ['"Cinzel"', "serif"],
        serif: ['"Source Serif 4"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        none: "0 0 #0000",
      },
    },
  },
  plugins: [],
};
