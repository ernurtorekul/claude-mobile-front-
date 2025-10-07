#!/usr/bin/env node

const { spawn } = require('child_process');
const net = require('net');

// Function to check if a port is available
function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.listen(port, () => {
      server.once('close', () => {
        resolve(true);
      });
      server.close();
    });

    server.on('error', () => {
      resolve(false);
    });
  });
}

// Function to find an available port starting from 3000
async function findAvailablePort() {
  // First try port 3000
  if (await checkPort(3000)) {
    return 3000;
  }

  // If 3000 is busy, try ports from 3001 upwards
  for (let port = 3001; port <= 3010; port++) {
    if (await checkPort(port)) {
      return port;
    }
  }

  // If no port found in range, use Next.js auto-detection
  return 0;
}

// Function to update NEXTAUTH_URL in .env.local
async function updateNextAuthUrl(port) {
  const fs = require('fs').promises;
  const path = require('path');

  try {
    const envPath = path.join(process.cwd(), '.env.local');
    let envContent = '';

    try {
      envContent = await fs.readFile(envPath, 'utf8');
    } catch (error) {
      // File doesn't exist, create it
      console.log('📋 Creating .env.local file...');
    }

    // Update NEXTAUTH_URL with the correct port
    const lines = envContent.split('\n');
    let updated = false;

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('NEXTAUTH_URL=')) {
        lines[i] = `NEXTAUTH_URL=http://localhost:${port}`;
        updated = true;
        break;
      }
    }

    if (!updated) {
      lines.push(`NEXTAUTH_URL=http://localhost:${port}`);
    }

    await fs.writeFile(envPath, lines.join('\n'));
    console.log(`✅ NEXTAUTH_URL updated to http://localhost:${port}`);
  } catch (error) {
    console.error('❌ Error updating .env.local:', error.message);
  }
}

// Main function
async function main() {
  console.log('🚀 AI Coding Assistant - Starting with port fallback...');
  console.log('========================================================');

  // Find available port
  const port = await findAvailablePort();
  console.log(`📡 Using port: ${port}${port === 3000 ? ' (preferred)' : ' (fallback)'}`);

  // Update NEXTAUTH_URL
  await updateNextAuthUrl(port);

  // Start the development server
  console.log(`🎯 Starting Next.js development server on port ${port}...`);
  console.log('📱 Mobile users: Use the URL shown below on your mobile device');
  console.log('🔐 Sign in with any GitHub account - no setup required!');
  console.log('');

  const devServer = spawn('npx', ['next', 'dev', '-p', port.toString()], {
    stdio: 'inherit',
    shell: true
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down development server...');
    devServer.kill('SIGINT');
  });

  process.on('SIGTERM', () => {
    devServer.kill('SIGTERM');
  });

  devServer.on('close', (code) => {
    console.log(`\n✅ Development server exited with code ${code}`);
    process.exit(code);
  });
}

// Run the main function
main().catch(console.error);