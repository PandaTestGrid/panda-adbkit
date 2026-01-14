#!/usr/bin/env node
/**
 * Build script for packaging adbkit into standalone binaries
 * Uses @yao-pkg/pkg (maintained fork of vercel/pkg)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TARGETS = {
  'macos-x64': 'node18-macos-x64',
  'macos-arm64': 'node18-macos-arm64',
  'linux-x64': 'node18-linux-x64',
  'win-x64': 'node18-win-x64',
};

const OUTPUT_DIR = path.join(__dirname, 'dist');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Get target from command line or build all
const targetArg = process.argv[2];
const targets = targetArg ? { [targetArg]: TARGETS[targetArg] } : TARGETS;

if (targetArg && !TARGETS[targetArg]) {
  console.error(`Unknown target: ${targetArg}`);
  console.error(`Available targets: ${Object.keys(TARGETS).join(', ')}`);
  process.exit(1);
}

console.log('Building adbkit binaries...\n');

for (const [name, target] of Object.entries(targets)) {
  const outputName = name.startsWith('win') ? `adbkit-${name}.exe` : `adbkit-${name}`;
  const outputPath = path.join(OUTPUT_DIR, outputName);
  
  console.log(`Building for ${name}...`);
  
  try {
    execSync(
      `npx @yao-pkg/pkg . --target ${target} --output "${outputPath}"`,
      { 
        stdio: 'inherit',
        cwd: __dirname 
      }
    );
    console.log(`✓ Built: ${outputPath}\n`);
  } catch (err) {
    console.error(`✗ Failed to build for ${name}\n`);
    process.exit(1);
  }
}

console.log('Done! Binaries are in:', OUTPUT_DIR);
