require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("../models/admin.model");
const { prompt } = require("enquirer");

async function main() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB successfully\n");

    // Check existing admins
    const existingAdmins = await Admin.find().select("username createdAt");
    console.log(`📋 Found ${existingAdmins.length} admin(s) in database:`);
    if (existingAdmins.length > 0) {
      existingAdmins.forEach((admin) => {
        console.log(`   - Username: ${admin.username} (Created: ${admin.createdAt})`);
      });
    } else {
      console.log("   No admins found");
    }

    console.log("\n🛠️  What would you like to do?");
    const { action } = await prompt({
      type: "select",
      name: "action",
      message: "Select an action:",
      choices: ["Create new admin", "Test admin login", "Delete all admins", "Exit"],
    });

    if (action === "Create new admin") {
      await createAdmin();
    } else if (action === "Test admin login") {
      await testLogin();
    } else if (action === "Delete all admins") {
      await deleteAllAdmins();
    }

    await mongoose.connection.close();
    console.log("\n✅ Process completed");
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

async function createAdmin() {
  try {
    const questions = [
      { type: "input", name: "username", message: "Enter username (alphanumeric, 3-20 chars): " },
      { type: "password", name: "password", message: "Enter password (min 6 chars): " },
      { type: "password", name: "confirmPassword", message: "Confirm password: " },
    ];

    const answers = await prompt(questions);

    if (answers.password !== answers.confirmPassword) {
      console.log("❌ Passwords don't match!");
      return;
    }

    // Check if username exists
    const existingAdmin = await Admin.findOne({ username: answers.username });
    if (existingAdmin) {
      console.log(`❌ Username "${answers.username}" already exists!`);
      return;
    }

    const admin = new Admin({
      username: answers.username,
      password: answers.password,
    });

    await admin.save();
    console.log(`\n✅ Admin user "${admin.username}" created successfully!`);
    console.log(`   Admin ID: ${admin._id}`);
    console.log(`   Created at: ${admin.createdAt}`);
  } catch (error) {
    console.error(`❌ Error creating admin: ${error.message}`);
  }
}

async function testLogin() {
  try {
    const questions = [
      { type: "input", name: "username", message: "Enter username: " },
      { type: "password", name: "password", message: "Enter password: " },
    ];

    const answers = await prompt(questions);

    const admin = await Admin.findOne({ username: answers.username });

    if (!admin) {
      console.log("❌ Admin not found!");
      return;
    }

    const isPasswordCorrect = await bcrypt.compare(answers.password, admin.password);

    if (isPasswordCorrect) {
      console.log("✅ Login successful!");
      console.log(`   Username: ${admin.username}`);
      console.log(`   Admin ID: ${admin._id}`);
    } else {
      console.log("❌ Password is incorrect!");
    }
  } catch (error) {
    console.error(`❌ Error testing login: ${error.message}`);
  }
}

async function deleteAllAdmins() {
  try {
    const { confirm } = await prompt({
      type: "confirm",
      name: "confirm",
      message: "Are you sure you want to delete ALL admins? This cannot be undone!",
    });

    if (!confirm) {
      console.log("❌ Cancelled");
      return;
    }

    const result = await Admin.deleteMany({});
    console.log(`✅ Deleted ${result.deletedCount} admin(s)`);
  } catch (error) {
    console.error(`❌ Error deleting admins: ${error.message}`);
  }
}

main();
