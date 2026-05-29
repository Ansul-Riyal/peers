/** @type {import('tailwindcss').Config} */

import ImageData from "./src/values/images-data.json";
import plugin from "tailwindcss/plugin.js";

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  plugins: [
    plugin(({ addUtilities }) => {
      addUtilities({
        ".field-sizing-content": {
          "field-sizing": "content",
        },
      });
    }),
  ],
  theme: {
    extend: {
      colors: {
        colorPrimary: "#00FF66",
        colorPrimaryDark: "#009944",
        colorPrimaryLight: "#80FFB3",
        colorBackground: "#000000",
        colorSurface: "#0a0a0a",
        colorSurfaceLight: "#1a1a1a",
        colorSurfaceVariant: "#121212",
        colorError: "#ff3366",
        colorSuccess: "#00ff66",
        textPrimary: "#ffffff",
        textPrimaryLight: "#e0e0e0",
        textSecondary: "#7c838a",
      },
      backgroundImage: {
        layerBlur1: `url(${ImageData.backdropBg})`,
      },
      fontFamily: {
        mona: "Mona-Sans, sans-serif",
        poppins: "Poppins, sans-serif"
      },
      maxWidth: {
        custom: "min(67vw, 570px)",
        custom2: "min(60vw, 610px)"
      },
      screens: {
        sm: "481px"
      }
    },
  }
}

