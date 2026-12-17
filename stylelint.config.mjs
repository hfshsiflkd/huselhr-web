/**
 * CSS-ийн lint (docs/PLAN.md 1-р үе шат): шууд бичсэн hex болон нэртэй өнгийг хориглоно, зөвхөн var(--…) токен.
 * Дизайн системийн tokens.css, bundle.css-ийг өөрчлөхгүй тул шалгахгүй.
 */
/** @type {import("stylelint").Config} */
const config = {
  ignoreFiles: ["src/styles/ds/**"],
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "color-no-invalid-hex": true,
  },
};

export default config;
