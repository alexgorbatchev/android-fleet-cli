import type { Meta, StoryObj } from "@storybook/react";
import { expect, fireEvent, fn, waitFor } from "storybook/test";
import { createLiveVideo } from "../../lib/createLiveVideo";
import { createPlayer } from "../../lib/createPlayer";
import { LiveScreen } from "../LiveScreen";
import { factory_videoStream, fixture_troubles } from "./fixtures";

const meta: Meta<typeof LiveScreen> = {
  component: LiveScreen,
  title: "android-fleet-dashboard/components/LiveScreen",
  args: { name: "pixel-7a" },
  decorators: [
    (Story) => (
      <div style={{ width: 432, height: 480 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof LiveScreen>;

export const Watching: Story = {
  args: { video: createLiveVideo({ watch: async () => factory_videoStream(), page: document, createPlayer }) },
  play: async ({ canvas }) => {
    const screen = await canvas.findByRole("img", { name: "Live screen of pixel-7a" });
    await waitFor(() => expect(screen).toHaveAttribute("height", "480"));
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
    await fireEvent.pointerDown(screen, { button: 0 });
    await fireEvent.keyDown(screen, { key: "a" });
  },
};

export const InHand: Story = {
  args: {
    video: createLiveVideo({ watch: async () => factory_videoStream(), page: document, createPlayer }),
    act: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const screen = await canvas.findByRole("application", { name: /Screen of pixel-7a/ });
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
    const size = { w: 216, h: 480 };
    // The picture is half as wide as its box, so it starts after a quarter of it.
    const { left, top } = screen.getBoundingClientRect();
    const at = (x: number, y: number): object => ({ clientX: left + 108 + x, clientY: top + y });
    await userEvent.pointer([
      { target: screen, coords: at(50, 100), keys: "[MouseLeft>]" },
      { target: screen, coords: at(500, 120) },
      { target: screen, coords: at(60, 130), keys: "[/MouseLeft]" },
    ]);
    await expect(args.act).toHaveBeenNthCalledWith(1, { kind: "down", finger: 0, x: 50, y: 100, ...size });
    await expect(args.act).toHaveBeenNthCalledWith(2, { kind: "move", finger: 0, x: 215, y: 120, ...size });
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "up", finger: 0, x: 60, y: 130, ...size });

    await userEvent.pointer({ target: screen, coords: at(50, 100), keys: "[MouseRight]" });
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "key", key: 4 });
    await fireEvent.wheel(screen, { ...at(10, 20), deltaY: 50 });
    await fireEvent.wheel(screen, { ...at(10, 20), deltaY: 80 });
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "wheel", x: 10, y: 20, steps: -2, ...size });

    screen.focus();
    await userEvent.keyboard("h{Enter}");
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "key", key: 66, meta: 0 });
    await userEvent.paste("from here");
    await expect(args.act).toHaveBeenLastCalledWith({ kind: "text", text: "from here" });
  },
};

export const WaitingForScreen: Story = {
  args: {
    canUsePhone: true,
    video: createLiveVideo({
      watch: fn(async () => new ReadableStream()),
      page: document,
      createPlayer,
      slowMs: 20,
    }),
  },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText("Waiting for the phone’s screen")).toBeVisible();
    await expect(canvas.getByText(/Select Use this phone to wake it remotely/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(await canvas.findByText("Waiting for the phone’s screen")).toBeVisible();
  },
};

export const NoPicture: Story = {
  args: {
    video: createLiveVideo({
      watch: async () => factory_videoStream(fixture_troubles.shift()),
      page: document,
      createPlayer,
    }),
  },
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText(/Could not create a video encoder/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(canvas.queryByRole("status")).toBeNull());
  },
};
