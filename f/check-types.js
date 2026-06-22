const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// Check if TypeScript is available
try {
  console.log("Checking TypeScript installation...");
  const tscVersion = execSync("npx tsc --version", { encoding: "utf8" });
  console.log("TypeScript version:", tscVersion);
} catch (error) {
  console.log("TypeScript not found, installing...");
  try {
    execSync("npm install -g typescript", { stdio: "inherit" });
  } catch (installError) {
    console.error("Failed to install TypeScript:", installError.message);
    process.exit(1);
  }
}

// Run type checking
try {
  console.log("Running type check...");
  const output = execSync("npx tsc --noEmit --project tsconfig.json", {
    encoding: "utf8",
    cwd: __dirname,
  });
  console.log("Type check passed!");
  console.log(output);
} catch (error) {
  console.log("Type check failed with errors:");
  console.log(error.stdout || error.message);

  // Try to parse and categorize errors
  if (error.stdout) {
    const errors = error.stdout
      .split("\n")
      .filter((line) => line.includes("error TS"));
    console.log(`\nFound ${errors.length} TypeScript errors:`);
    errors.forEach((error, index) => {
      console.log(`${index + 1}. ${error}`);
    });
  }
}
