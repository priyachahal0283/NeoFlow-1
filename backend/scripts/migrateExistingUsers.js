/**
 * Migration Script: Safely migrate existing users to set emailVerified: true
 * Run this to ensure existing accounts created before email verification was introduced
 * are not locked out of the application.
 */

const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const migrateExistingUsers = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error('MONGO_URI is not set in environment.');
            process.exit(1);
        }

        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB for user migration...');

        // Find users who do not have emailVerified field set or where it is null/undefined
        const filter = {
            $or: [
                { emailVerified: { $exists: false } },
                { emailVerified: null },
            ],
        };

        const count = await mongoose.connection.db.collection('users').countDocuments(filter);
        console.log(`Found ${count} existing user(s) requiring backward-compatible migration.`);

        if (count > 0) {
            const result = await mongoose.connection.db.collection('users').updateMany(
                filter,
                {
                    $set: {
                        emailVerified: true,
                        emailVerificationAttempts: 0,
                    },
                }
            );
            console.log(`Successfully migrated ${result.modifiedCount} user(s) to emailVerified: true.`);
        } else {
            console.log('All existing users already have emailVerified defined.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err.message);
        process.exit(1);
    }
};

migrateExistingUsers();
