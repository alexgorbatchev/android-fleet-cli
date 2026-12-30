import type { Preview } from "storybook-react-rsbuild";
import { DensityProvider, ThemeProvider } from "@alexgorbatchev/shadcn";
import { assertIconAlignment } from "@alexgorbatchev/shadcn/testing";
import "../src/styles.css";

const preview: Preview = {
  // Every icon stands on the first line of its text, within 1px.
  afterEach: ({ canvasElement }) => assertIconAlignment(canvasElement.ownerDocument.body),
  decorators: [
    (Story) => (
      <ThemeProvider defaultTheme="system" storageKey="android-fleet.theme">
        <DensityProvider density="comfortable" touchOnMobile>
          <Story />
        </DensityProvider>
      </ThemeProvider>
    ),
  ],
};

export default preview;
