import js from "@eslint/js";
import ts from "typescript-eslint";
export default ts.config({
  files: ["**/*.ts"],
  extends: [js.configs.recommended, ...ts.configs.recommended],
});
