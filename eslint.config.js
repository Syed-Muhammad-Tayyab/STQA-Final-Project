const globals = require("globals");
module.exports = [
  { ignores: ["coverage/**", "results/**"] },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: { ...globals.node, ...globals.browser, ...globals.jest }
    },
    rules: {
      "no-unused-vars": "warn",
      "no-undef": "error",
      "eqeqeq": "error",
      "curly": "error",
      "semi": ["error", "always"]
    }
  }
];
