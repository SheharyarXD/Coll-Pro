#!/usr/bin/env node

/**
 * Test script to verify the application setup
 */

const fs = require("fs");
const path = require("path");

console.log("🧪 Running Application Tests...\n");

// Test 1: Check if essential files exist
const essentialFiles = [
  "package.json",
  "tsconfig.json",
  "tailwind.config.js",
  "vite.config.ts",
  "src/main.tsx",
  "src/App.tsx",
  "src/index.css",
  "src/components/Layout.tsx",
  "src/components/ErrorBoundary.tsx",
  "src/components/LoadingSpinner.tsx",
  "src/contexts/LanguageContext.tsx",
  "src/lib/utils.ts",
  "src/lib/api.ts",
  "src/lib/callUtils.ts",
  "src/types/user.ts",
  "src/types/api.ts",
  "src/types/common.ts",
  "src/constants/index.ts",
  "src/hooks/useApi.ts",
  ".env",
  ".env.example",
];

console.log("📁 Checking essential files...");
let missingFiles = [];

essentialFiles.forEach((file) => {
  if (fs.existsSync(file)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file}`);
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.log(`\n⚠️  Missing files: ${missingFiles.length}`);
  missingFiles.forEach((file) => console.log(`   - ${file}`));
} else {
  console.log("\n✅ All essential files present");
}

// Test 2: Check package.json dependencies
console.log("\n📦 Checking package.json...");
try {
  const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));

  const requiredDeps = [
    "react",
    "react-dom",
    "react-router-dom",
    "lucide-react",
    "tailwindcss",
    "framer-motion",
    "zod",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
  ];

  const allDeps = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  };

  requiredDeps.forEach((dep) => {
    if (allDeps[dep]) {
      console.log(`✅ ${dep}: ${allDeps[dep]}`);
    } else {
      console.log(`❌ ${dep}: Missing`);
    }
  });
} catch (error) {
  console.log("❌ Error reading package.json");
}

// Test 3: Check TypeScript configuration
console.log("\n🔧 Checking TypeScript configuration...");
try {
  const tsConfig = JSON.parse(fs.readFileSync("tsconfig.json", "utf8"));

  if (
    tsConfig.compilerOptions &&
    tsConfig.compilerOptions.paths &&
    tsConfig.compilerOptions.paths["@/*"]
  ) {
    console.log("✅ Path aliases configured");
  } else {
    console.log("❌ Path aliases not configured");
  }

  if (
    tsConfig.compilerOptions &&
    tsConfig.compilerOptions.jsx === "react-jsx"
  ) {
    console.log("✅ React JSX configured");
  } else {
    console.log("❌ React JSX not configured");
  }
} catch (error) {
  console.log("❌ Error reading tsconfig.json");
}

// Test 4: Check Tailwind configuration
console.log("\n🎨 Checking Tailwind configuration...");
try {
  const tailwindConfig = fs.readFileSync("tailwind.config.js", "utf8");

  if (tailwindConfig.includes("./src/**/*.{ts,tsx}")) {
    console.log("✅ Tailwind content paths configured");
  } else {
    console.log("❌ Tailwind content paths not configured");
  }

  if (tailwindConfig.includes("tailwindcss-animate")) {
    console.log("✅ Tailwind animate plugin configured");
  } else {
    console.log("❌ Tailwind animate plugin not configured");
  }
} catch (error) {
  console.log("❌ Error reading tailwind.config.js");
}

// Test 5: Check for UI components
console.log("\n🎯 Checking UI components...");
const uiComponents = [
  "src/components/ui/button.tsx",
  "src/components/ui/card.tsx",
  "src/components/ui/input.tsx",
  "src/components/ui/label.tsx",
  "src/components/ui/select.tsx",
  "src/components/ui/badge.tsx",
  "src/components/ui/alert.tsx",
  "src/components/ui/dialog.tsx",
  "src/components/ui/tabs.tsx",
  "src/components/ui/toast.tsx",
  "src/components/ui/toaster.tsx",
  "src/components/ui/use-toast.ts",
];

let missingUiComponents = [];

uiComponents.forEach((component) => {
  if (fs.existsSync(component)) {
    console.log(`✅ ${path.basename(component)}`);
  } else {
    console.log(`❌ ${path.basename(component)}`);
    missingUiComponents.push(component);
  }
});

if (missingUiComponents.length > 0) {
  console.log(`\n⚠️  Missing UI components: ${missingUiComponents.length}`);
} else {
  console.log("\n✅ All UI components present");
}

// Test 6: Check environment variables
console.log("\n🌍 Checking environment variables...");
try {
  const envContent = fs.readFileSync(".env", "utf8");

  if (envContent.includes("VITE_APP_NAME")) {
    console.log("✅ VITE_APP_NAME configured");
  } else {
    console.log("❌ VITE_APP_NAME not configured");
  }

  if (envContent.includes("VITE_API_BASE_URL")) {
    console.log("✅ VITE_API_BASE_URL configured");
  } else {
    console.log("❌ VITE_API_BASE_URL not configured");
  }
} catch (error) {
  console.log("❌ Error reading .env file");
}

// Summary
console.log("\n" + "=".repeat(50));
console.log("📊 TEST SUMMARY");
console.log("=".repeat(50));

const totalTests = 6;
let passedTests = 0;

if (missingFiles.length === 0) passedTests++;
if (missingUiComponents.length === 0) passedTests++;

console.log(`Tests passed: ${passedTests}/${totalTests}`);

if (passedTests === totalTests) {
  console.log("🎉 All tests passed! The application should work correctly.");
} else {
  console.log("⚠️  Some tests failed. Please check the issues above.");
}

console.log("\n🚀 To run the application:");
console.log("1. npm install");
console.log("2. npm run dev");
console.log("3. Open http://localhost:5173");

console.log("\n📝 Or use the provided scripts:");
console.log("- PowerShell: .\\fix-and-run.ps1");
console.log("- Batch: install-and-run.bat");
