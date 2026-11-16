// One-off admin password reset, for when you can't log in.
// Usage (from backend/):  node scripts/reset-admin-password.mjs <newPassword> [username]
// Pass the plain password — it's hashed here before being saved.
// If username is omitted, resets the only admin user (errors if there's more than one).
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import User from '../src/modules/auth/user.model.js';

const [newPassword, username] = process.argv.slice(2);

if (!newPassword || newPassword.length < 8) {
  console.error('Usage: node scripts/reset-admin-password.mjs <newPassword (min 8 chars)> [username]');
  process.exit(1);
}

try {
  await connectDB();

  let user;
  if (username) {
    user = await User.findOne({ username });
    if (!user) throw new Error(`No user named "${username}"`);
  } else {
    const admins = await User.find({ role: 'admin' });
    if (admins.length === 0) throw new Error('No admin user exists — start the server once with ADMIN_USERNAME/ADMIN_PASSWORD_HASH set');
    if (admins.length > 1) throw new Error(`Multiple admins (${admins.map((a) => a.username).join(', ')}) — pass a username`);
    user = admins[0];
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  console.log(`Password reset for admin "${user.username}". Log in at /admin/login with the new password.`);
} catch (err) {
  console.error('Reset failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.connection.close();
}
