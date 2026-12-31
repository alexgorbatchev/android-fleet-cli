/** How often the page asks for news while someone looks at it. */
export const REFRESH_MS = 2_500;

/** How much of the end of a job's output the page shows. */
export const OUTPUT_BYTES = 131_072;

/** How long the first picture of a live video may take before the page says why it may be missing. */
export const SLOW_MS = 5_000;

/** How long the page waits before it asks again for a live video that broke off. */
export const RETRY_MS = 1_500;

/** Android's numbers for the keys that have a button on the page. */
export const PHONE_KEYS = { home: 3, back: 4, power: 26, enter: 66, recent: 187, wake: 224 };
