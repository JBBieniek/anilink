// Configuration for AniLink Mobile App
//
// IMPORTANT: When running on a physical device with Expo Go,
// you need to replace the API_URL with your computer's local IP address.
//
// To find your local IP:
// - Windows: Run `ipconfig` in Command Prompt
// - Mac/Linux: Run `ifconfig` or `ip addr` in Terminal
// Look for an IP like 192.168.x.x or 10.0.x.x
//
// Example: export const API_URL = "http://192.168.1.100:3001";

// Default: works for Android emulator
// For physical device: change to your computer's IP
// Using localtunnel for WSL2 access
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "https://loose-trees-dig.loca.lt";

// For iOS simulator, you can use localhost:
// export const API_URL = "http://localhost:3001";

// For physical Android device on same network:
// export const API_URL = "http://YOUR_COMPUTER_IP:3001";
