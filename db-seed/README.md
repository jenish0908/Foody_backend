# Database Seed Data

This directory contains backup/seed data files for the Foody application.

## Files

- `foody.users.json` - User data (including admin and regular users)
- `foody.restaurants.json` - Restaurant data
- `foody.dishes.json` - Dish data (linked to restaurants)

## Format

The JSON files are in MongoDB export format with extended JSON syntax:
- `$oid` for ObjectId references
- `$date` for date fields

## Usage

### Seed All Data

To seed the database with all data:

```bash
npm run seed-all
```

Or directly:

```bash
node seed-all.js
```

### Reset Passwords

After seeding, if you need to reset passwords to known values:

```bash
npm run reset-passwords
```

This will reset passwords for:
- `admin@foody.com` → `admin123`
- `user@test.com` → `password123`
- Other users → `password123`

## Notes

- The script will skip existing records (based on email for users, name for restaurants, name+restaurant for dishes)
- Passwords in the JSON files are already hashed - the script uses MongoDB collection operations to bypass Mongoose hooks and prevent double-hashing
- Restaurant IDs in dishes will be automatically mapped to new IDs if restaurants are recreated
- The script maintains relationships between dishes and restaurants

## Troubleshooting Login Issues

If you're getting "Invalid credentials" after seeding:

1. **Run the password reset script:**
   ```bash
   npm run reset-passwords
   ```

2. **Or manually reset passwords** using the admin panel or MongoDB shell

3. **Default credentials after reset:**
   - Admin: `admin@foody.com` / `admin123`
   - Test User: `user@test.com` / `password123`

## Adding New Seed Data

1. Export data from MongoDB using `mongoexport`:
   ```bash
   mongoexport --db=foody --collection=users --out=db-seed/foody.users.json --pretty
   mongoexport --db=foody --collection=restaurants --out=db-seed/foody.restaurants.json --pretty
   mongoexport --db=foody --collection=dishes --out=db-seed/foody.dishes.json --pretty
   ```

2. Place the exported JSON files in the `db-seed/` directory

3. Run `npm run seed-all` to seed the database

4. Run `npm run reset-passwords` to set known passwords for login
