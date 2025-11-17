#!/usr/bin/env node

/**
 * Test script to send push notifications via Expo Push API
 *
 * Usage:
 *   node scripts/send-test-push.js "<expo-push-token>"
 *
 * Example:
 *   node scripts/send-test-push.js "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
 */

const https = require("https");

const EXPO_PUSH_TOKEN = process.argv[2];

if (!EXPO_PUSH_TOKEN) {
  console.error("❌ Error: Please provide an Expo Push Token");
  console.log("\nUsage:");
  console.log("  node scripts/send-test-push.js <expo-push-token>");
  console.log("\nExample:");
  console.log(
    "  node scripts/send-test-push.js ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
  );
  process.exit(1);
}

const message = {
  to: EXPO_PUSH_TOKEN,
  sound: "default",
  title: "Test Push Notification",
  body: "This is a test push notification from your backend!",
  data: {
    type: 3, // SYSTEM_ANNOUNCEMENT
    test: true,
    timestamp: new Date().toISOString(),
  },
  richContent: {
    image:
      "https://imgs.search.brave.com/UAoO7zfp3sAa18neVJ4ldklkL_Q4ER1CAPbtYtiRDDs/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jZG4t/ZnJvbnQuZnJlZXBp/ay5jb20vaG9tZS9h/bm9uLXJ2bXAvY3Jl/YXRpdml0eS91cHNj/YWxlci1tYWduaWZp/Yy1tb2RlbHMtcG9z/dGVyLXYyLndlYnA",
  },
  badge: 5,
  priority: "high",
  channelId: "system",
};

const postData = JSON.stringify([message]);

const options = {
  hostname: "exp.host",
  port: 443,
  path: "/--/api/v2/push/send",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(postData),
    Accept: "application/json",
    "Accept-Encoding": "gzip, deflate",
  },
};

console.log("📤 Sending push notification...");
console.log("Token:", EXPO_PUSH_TOKEN);
console.log("Message:", JSON.stringify(message, null, 2));
console.log("");

const req = https.request(options, (res) => {
  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const response = JSON.parse(data);
      console.log("✅ Response from Expo:", JSON.stringify(response, null, 2));

      if (response.data && response.data[0]) {
        const result = response.data[0];
        if (result.status === "ok") {
          console.log("\n✅ Push notification sent successfully!");
          console.log("Receipt ID:", result.id);
        } else if (result.status === "error") {
          console.log("\n❌ Error sending notification:");
          console.log("Message:", result.message);
          console.log("Details:", result.details);
        }
      }
    } catch (error) {
      console.error("❌ Error parsing response:", error.message);
      console.log("Raw response:", data);
    }
  });
});

req.on("error", (error) => {
  console.error("❌ Request error:", error.message);
});

req.write(postData);
req.end();
