import js from "@eslint/js";
import globals from "globals";
export default [
  {
    ignores: [
      "playwright-report/**",
      "reports/**",
      "test-results/**",
      ".visual/**",
    ],
  },
  js.configs.recommended,
  { rules: { "no-empty": ["error", { allowEmptyCatch: true }] } },
  { languageOptions: { globals: globals.node } },
  {
    files: ["docs/**/*.{js,mjs}"],
    languageOptions: {
      globals: {
        ...Object.fromEntries(
          Object.keys(globals.node).map((key) => [key, "off"]),
        ),
        ...globals.browser,
      },
    },
  },
  {
    files: ["test/**", "scripts/**", "visual/**"],
    languageOptions: { globals: globals.browser },
  },
];
