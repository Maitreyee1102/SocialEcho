const axios = require("axios");

const API_BASE_URL = "http://localhost:4000";
let accessToken = null;

async function testFullAdminFlow() {
  try {
    console.log("🔐 Testing Full Admin Authentication Flow\n");

    // Step 1: Sign in
    console.log("Step 1️⃣: Signing in...");
    const signInResponse = await axios.post(`${API_BASE_URL}/admin/signin`, {
      username: "admin",
      password: "admin123",
    });

    accessToken = signInResponse.data.accessToken;
    console.log("✅ Signed in successfully");
    console.log(`   Access Token: ${accessToken.substring(0, 50)}...\n`);

    // Step 2: Try to access protected endpoint WITHOUT token
    console.log("Step 2️⃣: Accessing /admin/logs WITHOUT token...");
    try {
      await axios.get(`${API_BASE_URL}/admin/logs`);
      console.log("❌ Request succeeded without token (should fail!)");
    } catch (error) {
      if (error.response?.status === 401) {
        console.log("✅ Correctly rejected (401 Unauthorized)\n");
      } else {
        console.log(`❌ Got unexpected error: ${error.response?.status}\n`);
      }
    }

    // Step 3: Try to access protected endpoint WITH token
    console.log("Step 3️⃣: Accessing /admin/logs WITH token...");
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/logs`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      console.log("✅ Request succeeded with token");
      console.log(`   Response status: ${response.status}`);
      console.log(`   Logs count: ${response.data.length}\n`);
    } catch (error) {
      console.log(`❌ Request failed with token!`);
      console.log(`   Status: ${error.response?.status}`);
      console.log(`   Message: ${error.response?.data?.message}`);
      console.log(`   This indicates an authorization issue!\n`);
    }

    // Step 4: Check if Authorization header is properly formatted
    console.log("Step 4️⃣: Verifying token format...");
    const parts = accessToken.split(".");
    if (parts.length === 3) {
      console.log("✅ Token has valid JWT format (3 parts separated by dots)");
    } else {
      console.log("❌ Token does not have valid JWT format");
    }

  } catch (error) {
    if (error.code === "ECONNREFUSED") {
      console.log("❌ Cannot connect to server at " + API_BASE_URL);
      console.log("Make sure the server is running: npm start");
    } else {
      console.log("❌ Error:", error.message);
      if (error.response) {
        console.log("Response:", error.response.data);
      }
    }
  }
}

testFullAdminFlow();
