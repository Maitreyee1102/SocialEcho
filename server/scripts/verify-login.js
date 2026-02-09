require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("../models/admin.model");

async function testAdminLogin(username, password) {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`\n🔐 Testing login with username: "${username}" and password: "${password}"\n`);

    const admin = await Admin.findOne({ username });

    if (!admin) {
      console.log("❌ Admin not found in database");
      return false;
    }

    const isPasswordCorrect = await bcrypt.compare(password, admin.password);

    if (isPasswordCorrect) {
      console.log("✅ Login credentials are CORRECT!\n");
      console.log("You can now log in to the admin panel at: http://localhost:3000/admin-signin");
      return true;
    } else {
      console.log("❌ Login credentials are INCORRECT!");
      return false;
    }
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    return false;
  } finally {
    await mongoose.connection.close();
  }
}

testAdminLogin("admin", "admin123").then(() => process.exit(0));
