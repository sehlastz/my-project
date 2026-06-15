import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Premium blue–teal palette on white
        brand: {
          50: "#eefcfb",
          100: "#d4f6f4",
          200: "#aeece9",
          300: "#76ddd9",
          400: "#38c4c2",
          500: "#1ba8a8",
          600: "#138888",
          700: "#136d6d",
          800: "#145757",
          900: "#154849",
        },
        ink: {
          DEFAULT: "#0f2e3d",
          soft: "#3a5562",
          muted: "#6b8290",
        },
        accent: {
          DEFAULT: "#2563eb",
          soft: "#60a5fa",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 40px -12px rgba(19, 109, 109, 0.18)",
        card: "0 4px 24px -8px rgba(15, 46, 61, 0.12)",
        glow: "0 0 0 1px rgba(27,168,168,0.18), 0 20px 50px -20px rgba(27,168,168,0.45)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin-slow 22s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
