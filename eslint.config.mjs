import prettier from "eslint-config-prettier/flat";
import astro from "eslint-plugin-astro";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  // Strict, type-aware TypeScript rules for .ts and the frontmatter of .astro files. The Astro
  // configs come after them, so .astro files keep the Astro parser (with the TypeScript parser inside).
  ...tseslint.configs.strictTypeChecked.map((config) => ({
    ...config,
    files: ["**/*.{ts,astro}"],
  })),
  ...astro.configs.recommended,
  {
    files: ["**/*.{ts,astro}"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".astro"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
  { files: ["**/*.ts"], languageOptions: { parserOptions: { projectService: true } } },
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { project: true } },
    rules: {
      // The Astro parser types template expressions (JSX in .map callbacks) as `error`, so these
      // rules report every element returned from a template expression.
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-return": "off",
    },
  },
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ["src/scripts/**/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  prettier,
  globalIgnores(["dist/**", ".astro/**", "node_modules/**"]),
]);
