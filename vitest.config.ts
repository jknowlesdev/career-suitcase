import { defineConfig } from 'vitest/config';

// Tests live only in src/, so copies of the repo in .scratch/ or
// .claude/worktrees/ are never picked up.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts']
  }
});
