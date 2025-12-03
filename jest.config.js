/** @type {import('jest').Config} */
export default {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: [],
  transform: {},
  moduleFileExtensions: ["js", "json", "jsx", "ts", "tsx", "node"],
  verbose: true,
  setupFilesAfterEnv: ["@testing-library/jest-dom"],
  testMatch: ["**/component.test.js"]
};
