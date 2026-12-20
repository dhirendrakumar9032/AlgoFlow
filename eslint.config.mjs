import parser from "@typescript-eslint/parser";
export default [
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    ignores: ["src/compiled.ts"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      "no-debugger": "error",
      "no-duplicate-case": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-binary-expression": "error",
      "no-cond-assign": "error",
      "no-fallthrough": "error",
      "no-self-assign": "error",
      "no-unsafe-finally": "error",
    },
  },
];
