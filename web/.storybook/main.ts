import { defineStorybookConfig } from "@alexgorbatchev/bun-browser-test/storybook";

export default defineStorybookConfig({
  stories: ["../src/components/stories/**/*.stories.tsx"],
  // Stories run through the same compiler as the page, so that they show what it ships.
  bunFinal: (config: Bun.BuildConfig) => ({ ...config, reactCompiler: true }),
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
});
