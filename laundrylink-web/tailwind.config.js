/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAFBFC",
        surface: "#FFFFFF",
        ink: "#1B2430",
        "ink-soft": "#5B6472",
        denim: {
          50: "#EEF3FA",
          100: "#D6E2F3",
          300: "#8FADD9",
          500: "#2D5DA1",
          600: "#254D87",
          700: "#1E3E6D",
        },
        marigold: {
          100: "#FBE9CE",
          400: "#E8A33D",
          500: "#D6912E",
        },
        line: "#E4E8EE",
        success: "#3A9D75",
        danger: "#D64545",
        warning: "#C98A1F",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
