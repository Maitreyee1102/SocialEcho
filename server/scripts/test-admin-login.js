require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("../models/admin.model");

async function testAdminLogin(username, password) {
  try {
    console.log(`\n🔍 Testing login for username: "${username}"`);
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const admin = await Admin.findOne({ username });

    if (!admin) {
      console.log("❌ Admin not found in database");
      return false;
    }

    console.log("✅ Admin found in database");
    console.log(`   Stored password hash: ${admin.password.substring(0, 50)}...`);

    const isPasswordCorrect = await bcrypt.compare(password, admin.password);

    if (isPasswordCorrect) {
      console.log("✅ Password matches! Login should work");
      return true;
    } else {
      console.log("❌ Password does NOT match!");
      console.log(`   Provided: "${password}"`);
      console.log(`   Stored hash: ${admin.password.substring(0, 50)}...`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    return false;
  } finally {
    await mongoose.connection.close();
  }
}

// Test the existing admins
const testCases = [
  { username: "maitreyee", password: "maitreyee" },
  { username: "maitreyee1102", password: "maitreyee1102" },
];

(async () => {
  for (const testCase of testCases) {
    await testAdminLogin(testCase.username, testCase.password);
  }
  process.exit(0);
})();
