import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Umami's own minified script.
    "public/umami.js",
    // Local tooling, not site code.
    ".claude/**",
    "notes/**",
    ".trash/**",
    // Git-ignored output of the accounts dev server and the per-lesson dev routes.
    ".dev-accounts/**",
    "src/app/(dev-lessons)/**",
  ]),
]);

export default eslintConfig;
