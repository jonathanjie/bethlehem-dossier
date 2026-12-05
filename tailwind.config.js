/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1628",
        navyDark: "#060D18",
        navyCard: "#12213A",
        cream: "#F4E7CE",
        creamMuted: "#DFCFAF",
        gold: "#E5A024",
        goldBright: "#F7C65E",
        crimson: "#B8282E",
        crimsonDark: "#7E191E",
        parchment: "#F4E7CE",
        ink: "#0B1628",
        midnight: "#060D18",
        moonlight: "#F4E7CE"
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      }
    }
  },
  plugins: []
};
