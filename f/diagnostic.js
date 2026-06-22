// Simple diagnostic script to check for issues
console.log("🔍 Running diagnostic checks...");

// Check if this is running in Node.js environment
if (
  typeof process !== "undefined" &&
  process.versions &&
  process.versions.node
) {
  console.log("✅ Node.js version:", process.versions.node);
} else {
  console.log("❌ Not running in Node.js environment");
}

// Check if we're in the right directory
const fs = require("fs");
const path = require("path");

console.log("📁 Current directory:", process.cwd());

// Check for essential files
const essentialFiles = [
  "package.json",
  "index.html",
  "vite.config.ts",
  "src/main.tsx",
  "src/App.tsx",
  "src/components/home.tsx",
];

console.log("\n📋 Checking essential files:");
essentialFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
  }
});

// Check node_modules
if (fs.existsSync("node_modules")) {
  console.log("✅ node_modules directory exists");

  // Check some key dependencies
  const keyDeps = ["react", "react-dom", "vite", "@vitejs/plugin-react"];
  console.log("\n📦 Checking key dependencies:");
  keyDeps.forEach((dep) => {
    if (fs.existsSync(`node_modules/${dep}`)) {
      console.log(`✅ ${dep}`);
    } else {
      console.log(`❌ ${dep} - MISSING`);
    }
  });
} else {
  console.log('❌ node_modules directory missing - run "npm install"');
}

console.log("\n🎯 Diagnostic complete!");
