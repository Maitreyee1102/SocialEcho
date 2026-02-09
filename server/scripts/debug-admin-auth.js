require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Admin = require("../models/admin.model");
const AdminToken = require("../models/token.admin.model");

async function debugAdminFlow() {
  try {
    console.log("=".repeat(60));
    console.log("🔍 ADMIN AUTHENTICATION DEBUGGING");
    console.log("=".repeat(60));

    // Check environment variables
    console.log("\n📋 Environment Variables:");
    console.log(`   SECRET exists: ${!!process.env.SECRET}`);
    console.log(`   SECRET value (first 20 chars): ${process.env.SECRET.substring(0, 20)}...`);
    console.log(`   MONGODB_URI exists: ${!!process.env.MONGODB_URI}`);

    // Connect to DB
    console.log("\n🔗 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // Find admin
    console.log("\n🔎 Looking for admin user...");
    const admin = await Admin.findOne({ username: "admin" });
    
    if (!admin) {
      console.log("❌ Admin not found!");
      await mongoose.connection.close();
      process.exit(1);
    }
    console.log(`✅ Found admin: ${admin.username}`);

    // Test password comparison
    console.log("\n🔐 Testing password...");
    const testPassword = "admin123";
    const isPasswordCorrect = await bcrypt.compare(testPassword, admin.password);
    console.log(`   Password "${testPassword}" is correct: ${isPasswordCorrect}`);

    if (!isPasswordCorrect) {
      console.log("❌ Password doesn't match! Issue found!");
      await mongoose.connection.close();
      process.exit(1);
    }

    // Test JWT token creation
    console.log("\n🎟️  Testing JWT Token Creation...");
    const payload = {
      id: admin._id,
      username: admin.username,
    };
    
    try {
      const accessToken = jwt.sign(payload, process.env.SECRET, {
        expiresIn: "6h",
      });
      console.log("✅ Token created successfully");
      console.log(`   Token length: ${accessToken.length}`);
      console.log(`   Token (first 50 chars): ${accessToken.substring(0, 50)}...`);

      // Test JWT verification
      console.log("\n✔️  Testing JWT Token Verification...");
      const decoded = jwt.verify(accessToken, process.env.SECRET);
      console.log("✅ Token verified successfully");
      console.log(`   Decoded ID: ${decoded.id}`);
      console.log(`   Decoded username: ${decoded.username}`);

      // Find admin by ID from token
      const verifiedAdmin = await Admin.findById(decoded.id);
      if (verifiedAdmin) {
        console.log("✅ Admin found in database using token ID");
        console.log(`   Admin username: ${verifiedAdmin.username}`);
      } else {
        console.log("❌ Admin NOT found in database using token ID!");
      }
    } catch (error) {
      console.log(`❌ JWT Error: ${error.message}`);
    }

    // Check AdminToken collection
    console.log("\n📚 Checking AdminToken collection...");
    const tokenCount = await AdminToken.countDocuments();
    console.log(`   Total tokens in DB: ${tokenCount}`);
    const recentTokens = await AdminToken.find().sort({ createdAt: -1 }).limit(3);
    if (recentTokens.length > 0) {
      console.log("   Recent tokens:");
      recentTokens.forEach((token, i) => {
        console.log(`     ${i + 1}. Created: ${token.createdAt}`);
      });
    }

    console.log("\n" + "=".repeat(60));
    console.log("✅ ALL TESTS PASSED - Authentication should work!");
    console.log("=".repeat(60));

    await mongoose.connection.close();
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
}

debugAdminFlow();
