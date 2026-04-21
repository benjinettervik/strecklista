/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm, welcoming dark palette — no gradients.
        // Accent colors lifted from the Södermanland-Nerikes Nations Kör logo:
        //   red flag → primary accent, green wreath → secondary, yellow → highlight.
        bg: {
          base: "#17171b",
          surface: "#20202a",
          elev: "#2a2a36",
          border: "#3a3a48",
        },
        text: {
          DEFAULT: "#f0f0f0",
          muted: "#a0a0a8",
          faint: "#707078",
        },
        accent: {
          DEFAULT: "#2f8f3b", // choir green (from the laurel wreath)
          hover: "#3ca849",
          muted: "#1f5a27",
        },
        choir: {
          red: "#c8362d",
          green: "#2f8f3b",
          "green-muted": "#1f5a27",
          yellow: "#f2c419",
        },
        good: "#7bc88a",
        bad: "#e57373",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 2px 10px rgba(0,0,0,0.35)",
        soft: "0 1px 3px rgba(0,0,0,0.35)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-once": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(0.96)" },
          "100%": { transform: "scale(1)" },
        },
        "slide-up": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 200ms ease-out",
        "pulse-once": "pulse-once 220ms ease-out",
        "slide-up": "slide-up 250ms cubic-bezier(0.32, 0.72, 0, 1)",
      },
    },
  },
  plugins: [],
};
