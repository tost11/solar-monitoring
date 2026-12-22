import {defineConfig} from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    testTimeout: 20000,
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
