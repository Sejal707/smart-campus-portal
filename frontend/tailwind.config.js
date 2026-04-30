/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0a0f1e",
        electric: "#3b82f6",
        cyan: "#06b6d4",
        slateglass: "rgba(148, 163, 184, 0.12)"
      },
      fontFamily: {
        heading: ["Syne", "sans-serif"],
        body: ["DM Sans", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(59,130,246,0.25), 0 18px 48px rgba(2,8,23,0.45)",
        cyan: "0 0 32px rgba(6,182,212,0.22)"
      },
      backgroundImage: {
        "mesh-glow":
          "radial-gradient(circle at top left, rgba(59,130,246,0.2), transparent 28%), radial-gradient(circle at top right, rgba(6,182,212,0.18), transparent 22%), linear-gradient(140deg, rgba(10,15,30,0.98), rgba(8,12,24,0.96))"
      }
    }
  },
  plugins: []
};
