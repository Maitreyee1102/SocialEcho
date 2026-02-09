const axios = require("axios");

const API_BASE_URL = "http://localhost:4000";

async function testAdminSignIn() {
  try {
    console.log("🌐 Testing Admin Sign-In API\n");
    console.log(`Endpoint: POST ${API_BASE_URL}/admin/signin`);
    console.log(`Credentials: username="admin", password="admin123"\n`);

    const response = await axios.post(`${API_BASE_URL}/admin/signin`, {
      username: "admin",
      password: "admin123",
    });

    console.log("✅ Sign-in successful!\n");
    console.log("📨 Response Status:", response.status);
    console.log("📨 Response Data:");
    console.log(JSON.stringify(response.data, null, 2));

    if (response.data.accessToken) {
      console.log("\n✅ Access token received successfully!");
      console.log(`Token (first 50 chars): ${response.data.accessToken.substring(0, 50)}...`);
    } else {
      console.log("\n❌ No access token in response!");
    }
  } catch (error) {
    console.log("❌ Sign-in failed!\n");
    if (error.response) {
      console.log("Error Status:", error.response.status);
      console.log("Error Data:", JSON.stringify(error.response.data, null, 2));
    } else if (error.code === "ECONNREFUSED") {
      console.log("❌ Connection refused - Server is not running!");
      console.log("Please start the server with: cd server && npm start");
    } else {
      console.log("Error:", error.message);
    }
  }
}

testAdminSignIn();
