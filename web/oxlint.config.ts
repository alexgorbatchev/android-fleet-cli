import glossaryTool from "./glossary/tool.json";
import createOxlintConfig from "@alexgorbatchev/typescript-ai-policy/oxlint-config";

export default createOxlintConfig({
  // Icons beside a text go through IconText or IconSlot, which keep them on its first line.
  jsPlugins: [{ name: "shadcn", specifier: "@alexgorbatchev/shadcn/oxlint" }],
  rules: { "shadcn/icon-text": "error" },
  ignorePatterns: [
    "dist/**",
    "coverage/**",
    // The glossary tool's own files, which its updates replace, and what it writes.
    ...Object.keys(glossaryTool).map((file) => `glossary/${file}`),
    "glossary/screens.ts",
    "glossary/changes/**",
    "glossary/site/*.js",
  ],
});
