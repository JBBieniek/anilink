import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: [".expo/**", "node_modules/**", "babel.config.js", "jest.config.js", "metro.config.js"],
  }
);
