// Create an admin account, or reset its password if it already exists.
// Usage: npm run create-admin -- you@example.com "your-password"
import { connect, query, hashPassword } from './db.js';

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run create-admin -- you@example.com "your-password"');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Password must be at least 8 characters.');
  process.exit(1);
}

await connect();
const { rows } = await query(
  `insert into admins (email, password_hash) values ($1, $2)
   on conflict (email) do update set password_hash = excluded.password_hash
   returning (xmax = 0) as created`,
  [email.trim().toLowerCase(), hashPassword(password)]
);
console.log(rows[0].created ? `Created admin ${email}` : `Reset password for ${email}`);
process.exit(0);
