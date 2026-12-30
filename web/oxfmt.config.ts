import glossaryTool from "./glossary/tool.json";
import createOxfmtConfig from "@alexgorbatchev/typescript-ai-policy/oxfmt-config";

export default createOxfmtConfig(() => ({
  ignorePatterns: [
    "dist/**",
    "coverage/**",
    // The glossary tool's own files, which its updates replace, and what it writes.
    ...Object.keys(glossaryTool).map((file) => `glossary/${file}`),
    "glossary/{tool,seen}.json",
    "glossary/screens.ts",
    "glossary/changes/**",
    "glossary/site/*.js",
  ],
}));
