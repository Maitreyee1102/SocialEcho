require("dotenv").config();
const mongoose = require("mongoose");
const Admin = require("../models/admin.model");

async function cleanAndCreateAdmin() {
  try {
    console.log("🔍 Connecting to MongoDB...\n");
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    // Delete existing admins
    const result = await Admin.deleteMany({});
    console.log(`✅ Deleted ${result.deletedCount} existing admin(s)\n`);

    // Create fresh admin
    const adminUsername = "admin";
    const adminPassword = "admin123";

    const newAdmin = new Admin({
      username: adminUsername,
      password: adminPassword,
    });

    await newAdmin.save();

    console.log("✅ New admin created successfully!\n");
    console.log("📝 Admin Credentials:");
    console.log("   Username: admin");
    console.log("   Password: admin123\n");
    console.log("⚠️  Make sure to change these credentials after your first login!");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

cleanAndCreateAdmin();
