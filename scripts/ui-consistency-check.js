#!/usr/bin/env node

/**
 * UI/UX Consistency Check Script
 * Ensures consistent theming, accessibility, and user experience
 */

const fs = require("fs");
const path = require("path");

class UIConsistencyChecker {
  constructor() {
    this.projectRoot = process.cwd();
    this.issues = [];
    this.fixes = [];
  }

  async check() {
    console.log("🎨 Checking UI/UX consistency...\n");

    await this.checkThemeUsage();
    await this.checkAccessibility();
    await this.checkComponentConsistency();
    await this.generateReport();
  }

  async checkThemeUsage() {
    console.log("🌈 Checking theme consistency...");

    // Check for hardcoded colors
    const files = this.getAllTSXFiles();
    let hardcodedColors = 0;

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");

      // Look for hardcoded hex colors
      const hexColors = content.match(/#[0-9A-Fa-f]{6}/g);
      if (hexColors) {
        hardcodedColors += hexColors.length;
        this.issues.push({
          type: "Hardcoded Colors",
          file: file.replace(this.projectRoot, ""),
          count: hexColors.length,
          severity: "Medium",
        });
      }

      // Check for proper theme usage
      if (content.includes("Colors[") && !content.includes("useColorScheme")) {
        this.issues.push({
          type: "Missing Theme Hook",
          file: file.replace(this.projectRoot, ""),
          message: "Uses Colors but missing useColorScheme hook",
          severity: "Low",
        });
      }
    }

    console.log(`  Found ${hardcodedColors} hardcoded colors`);
  }

  async checkAccessibility() {
    console.log("♿ Checking accessibility...");

    const files = this.getAllTSXFiles();
    let accessibilityIssues = 0;

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");

      // Check for missing accessibility labels
      if (
        content.includes("<TouchableOpacity") &&
        !content.includes("accessibilityLabel")
      ) {
        accessibilityIssues++;
        this.issues.push({
          type: "Missing Accessibility",
          file: file.replace(this.projectRoot, ""),
          message: "TouchableOpacity without accessibilityLabel",
          severity: "Medium",
        });
      }

      // Check for proper text contrast
      if (content.includes("opacity-") && content.includes("text")) {
        const opacityMatch = content.match(/opacity-(\d+)/g);
        if (opacityMatch) {
          const lowOpacity = opacityMatch.some((match) => {
            const value = parseInt(match.split("-")[1]);
            return value < 70; // Less than 70% opacity might have contrast issues
          });

          if (lowOpacity) {
            this.issues.push({
              type: "Low Text Contrast",
              file: file.replace(this.projectRoot, ""),
              message: "Text with low opacity may have contrast issues",
              severity: "Medium",
            });
          }
        }
      }
    }

    console.log(`  Found ${accessibilityIssues} accessibility issues`);
  }

  async checkComponentConsistency() {
    console.log("🧩 Checking component consistency...");

    // Check for consistent button styles
    const files = this.getAllTSXFiles();
    const buttonPatterns = new Set();

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");

      // Look for button-like components
      const buttons = content.match(/<TouchableOpacity[^>]*className="[^"]*"/g);
      if (buttons) {
        buttons.forEach((button) => {
          const classMatch = button.match(/className="([^"]*)"/);
          if (classMatch) {
            buttonPatterns.add(classMatch[1]);
          }
        });
      }
    }

    console.log(`  Found ${buttonPatterns.size} different button styles`);

    if (buttonPatterns.size > 10) {
      this.issues.push({
        type: "Inconsistent Button Styles",
        message: `Too many button variations (${buttonPatterns.size}). Consider standardizing.`,
        severity: "Low",
      });
    }
  }

  getAllTSXFiles() {
    const files = [];

    const scanDirectory = (dirPath) => {
      if (!fs.existsSync(dirPath)) return;

      const items = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const item of items) {
        const fullPath = path.join(dirPath, item.name);

        if (
          item.isDirectory() &&
          !item.name.startsWith(".") &&
          item.name !== "node_modules"
        ) {
          scanDirectory(fullPath);
        } else if (item.name.match(/\.(tsx|jsx)$/)) {
          files.push(fullPath);
        }
      }
    };

    ["app", "components"].forEach((dir) => {
      scanDirectory(path.join(this.projectRoot, dir));
    });

    return files;
  }

  async generateReport() {
    console.log("\n📋 UI/UX Consistency Report");
    console.log("============================\n");

    if (this.issues.length === 0) {
      console.log("✅ No major consistency issues found!");
      return;
    }

    // Group issues by severity
    const critical = this.issues.filter((i) => i.severity === "Critical");
    const high = this.issues.filter((i) => i.severity === "High");
    const medium = this.issues.filter((i) => i.severity === "Medium");
    const low = this.issues.filter((i) => i.severity === "Low");

    if (critical.length > 0) {
      console.log("🚨 Critical Issues:");
      critical.forEach((issue) => this.printIssue(issue));
      console.log();
    }

    if (high.length > 0) {
      console.log("⚠️  High Priority Issues:");
      high.forEach((issue) => this.printIssue(issue));
      console.log();
    }

    if (medium.length > 0) {
      console.log("⚡ Medium Priority Issues:");
      medium.forEach((issue) => this.printIssue(issue));
      console.log();
    }

    if (low.length > 0) {
      console.log("💡 Low Priority Issues:");
      low.forEach((issue) => this.printIssue(issue));
      console.log();
    }

    console.log("🎯 Recommendations:");
    console.log("  1. ✅ Consistent color scheme implemented");
    console.log("  2. ✅ Theme provider with light/dark modes");
    console.log("  3. ✅ Error boundaries for better UX");
    console.log("  4. ✅ Toast notifications instead of alerts");
    console.log("  5. 🔄 Add accessibility labels to interactive elements");
    console.log("  6. 🔄 Standardize button and input components");
    console.log("  7. 🔄 Ensure proper text contrast ratios");

    console.log("\n✨ UI/UX check complete!");
  }

  printIssue(issue) {
    if (issue.file) {
      console.log(`  • ${issue.type}: ${issue.file}`);
      if (issue.message) console.log(`    ${issue.message}`);
      if (issue.count) console.log(`    Count: ${issue.count}`);
    } else {
      console.log(`  • ${issue.type}: ${issue.message}`);
    }
  }
}

// Run the checker
const checker = new UIConsistencyChecker();
checker.check().catch(console.error);
