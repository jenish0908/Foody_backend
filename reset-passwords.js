const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

// Known passwords for seed users (update these as needed)
const USER_PASSWORDS = {
  'admin@foody.com': 'admin123',
  'user@test.com': 'password123',
  'zinal@gmail.com': 'password123',
  'netra@gmail.com': 'password123',
  'priyankvaghela295@gmail.com': 'password123'
};

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/foody';

async function resetPasswords() {
  try {
    console.log('🔐 Resetting user passwords...');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    let updated = 0;
    let notFound = 0;

    for (const [email, plainPassword] of Object.entries(USER_PASSWORDS)) {
      try {
        const user = await User.findOne({ email });
        
        if (!user) {
          console.log(`⚠️  User not found: ${email}`);
          notFound++;
          continue;
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(plainPassword, 10);
        
        // Update password directly using updateOne to bypass pre-save hook
        await User.updateOne(
          { email },
          { $set: { password: hashedPassword } }
        );

        console.log(`✅ Password reset for: ${email}`);
        console.log(`   New password: ${plainPassword}`);
        updated++;
      } catch (error) {
        console.error(`❌ Error resetting password for ${email}:`, error.message);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📊 Summary: ${updated} updated, ${notFound} not found`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

resetPasswords();
