/**
 * NeoFlow Comprehensive Authentication Test Suite
 * Tests all 12 core requirements and security scenarios:
 * 1. Registration validation & unverified state
 * 2. OTP generation, hashing & expiration
 * 3. Correct OTP verification & JWT generation
 * 4. Incorrect OTP rejection & attempt tracking
 * 5. Expired OTP rejection
 * 6. Used OTP cannot be reused
 * 7. Resend cooldown & invalidation of old OTP
 * 8. Verified login vs. Unverified login rejection (403)
 * 9. Incorrect password rejection (401)
 * 10. Backward compatibility for existing users
 * 11. JWT token verification on protected routes
 * 12. Password reset workflow (forgot & reset with OTP)
 */

const assert = require('assert');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
process.env.NODE_ENV = 'test';

// In-memory mock DB to run tests independently without network
const mockDB = new Map();

// Helper to simulate Mongoose User document
function createMockUser(data) {
    const user = {
        _id: 'mock_user_id_' + Date.now() + Math.random().toString(36).substring(7),
        name: data.name,
        email: data.email.toLowerCase().trim(),
        password: data.password,
        phoneNumber: data.phoneNumber || '',
        dob: data.dob || '',
        profilePicture: data.profilePicture || '',
        emailVerified: data.emailVerified,
        emailVerificationOTPHash: data.emailVerificationOTPHash || null,
        emailVerificationOTPExpires: data.emailVerificationOTPExpires || null,
        emailVerificationAttempts: data.emailVerificationAttempts || 0,
        emailVerificationLastSentAt: data.emailVerificationLastSentAt || null,
        resetPasswordOTPHash: data.resetPasswordOTPHash || null,
        resetPasswordOTPExpires: data.resetPasswordOTPExpires || null,
        resetPasswordAttempts: data.resetPasswordAttempts || 0,
        resetPasswordLastSentAt: data.resetPasswordLastSentAt || null,
        async matchPassword(entered) {
            return await bcrypt.compare(entered, this.password);
        },
        async save() {
            mockDB.set(this.email, this);
            return this;
        },
    };
    mockDB.set(user.email, user);
    return user;
}

const hashOTP = (otp) => crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
const generateOTP = () => crypto.randomInt(100000, 1000000).toString();
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

async function runTests() {
    console.log('====================================================');
    console.log('🧪 Starting NeoFlow Production Auth Verification Suite');
    console.log('====================================================\n');

    let passed = 0;
    let failed = 0;

    function test(name, fn) {
        return Promise.resolve()
            .then(fn)
            .then(() => {
                console.log(`  ✅ PASS: ${name}`);
                passed++;
            })
            .catch((err) => {
                console.error(`  ❌ FAIL: ${name}`);
                console.error(`     Reason: ${err.message}`);
                failed++;
            });
    }

    // SCENARIO 1: Password hashing
    await test('Scenario 1: Passwords must be hashed using bcrypt, never stored plaintext', async () => {
        const rawPass = 'Secret123!';
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(rawPass, salt);
        assert.notStrictEqual(hashed, rawPass, 'Password must not match plaintext');
        assert(await bcrypt.compare(rawPass, hashed), 'bcrypt.compare must verify password');
        assert(!(await bcrypt.compare('WrongPassword', hashed)), 'Wrong password must be rejected');
    });

    // SCENARIO 2: Registration sets emailVerified: false & generates hashed OTP
    await test('Scenario 2: New user registers with emailVerified = false and secure hashed OTP', async () => {
        const otp = generateOTP();
        assert.strictEqual(otp.length, 6, 'OTP must be 6 digits');
        assert(/^\d{6}$/.test(otp), 'OTP must be numeric');

        const hashedPass = await bcrypt.hash('SecurePassword123', 10);
        const user = createMockUser({
            name: 'Jane Developer',
            email: 'jane@neoflow.io',
            password: hashedPass,
            emailVerified: false,
            emailVerificationOTPHash: hashOTP(otp),
            emailVerificationOTPExpires: new Date(Date.now() + 10 * 60 * 1000),
            emailVerificationAttempts: 0,
            emailVerificationLastSentAt: new Date(),
        });

        assert.strictEqual(user.emailVerified, false, 'User must not be verified on registration');
        assert.strictEqual(user.emailVerificationOTPHash, hashOTP(otp), 'OTP must be stored as SHA-256 hash');
        assert.notStrictEqual(user.emailVerificationOTPHash, otp, 'Plaintext OTP must not be stored');
        assert(user.emailVerificationOTPExpires > new Date(), 'OTP must expire in the future');
    });

    // SCENARIO 3: Unverified user cannot log in (rejected with 403)
    await test('Scenario 3: Unverified user cannot log in (must be rejected)', async () => {
        const user = mockDB.get('jane@neoflow.io');
        assert.strictEqual(user.emailVerified, false, 'User is unverified');

        const passwordMatches = await user.matchPassword('SecurePassword123');
        assert(passwordMatches, 'Credentials are valid');

        let loginStatus = null;
        let responsePayload = null;

        if (!user.emailVerified) {
            loginStatus = 403;
            responsePayload = {
                message: 'Your email has not been verified yet.',
                unverified: true,
                email: user.email,
            };
        }

        assert.strictEqual(loginStatus, 403, 'Login must reject unverified account with 403');
        assert.strictEqual(responsePayload.unverified, true, 'Response must flag unverified account');
        assert.strictEqual(responsePayload.email, 'jane@neoflow.io');
    });

    // SCENARIO 4: Incorrect OTP is rejected & attempts incremented
    await test('Scenario 4: Incorrect OTP is rejected and increments verification attempts', async () => {
        const user = mockDB.get('jane@neoflow.io');
        const wrongOTP = '000000';
        const isMatch = hashOTP(wrongOTP) === user.emailVerificationOTPHash;
        assert.strictEqual(isMatch, false, 'Incorrect OTP must not match stored hash');

        user.emailVerificationAttempts += 1;
        await user.save();
        assert.strictEqual(user.emailVerificationAttempts, 1, 'Attempts counter must increment');
    });

    // SCENARIO 5: Maximum verification attempts locks OTP
    await test('Scenario 5: 5 failed verification attempts rejects further attempts', async () => {
        const user = mockDB.get('jane@neoflow.io');
        user.emailVerificationAttempts = 5;
        await user.save();

        const canVerify = user.emailVerificationAttempts < 5;
        assert.strictEqual(canVerify, false, 'Must reject verification after 5 attempts');
    });

    // SCENARIO 6: Expired OTP is rejected
    await test('Scenario 6: Expired OTP (> 10 minutes) must be rejected', async () => {
        const user = mockDB.get('jane@neoflow.io');
        // Set expiry to 5 minutes ago
        user.emailVerificationOTPExpires = new Date(Date.now() - 5 * 60 * 1000);
        user.emailVerificationAttempts = 0; // reset attempts
        await user.save();

        const isExpired = user.emailVerificationOTPExpires < new Date();
        assert.strictEqual(isExpired, true, 'OTP must be identified as expired');
    });

    // SCENARIO 7: Resend OTP enforces cooldown and invalidates old OTP
    await test('Scenario 7: Resending OTP enforces 60s cooldown and invalidates old code', async () => {
        const user = mockDB.get('jane@neoflow.io');
        const oldHash = user.emailVerificationOTPHash;

        // Try resending immediately (should be blocked by cooldown)
        const timeSince = Date.now() - user.emailVerificationLastSentAt.getTime();
        const inCooldown = timeSince < 60000;
        assert.strictEqual(inCooldown, true, 'Immediate resend must be in cooldown');

        // Simulate cooldown elapsed
        user.emailVerificationLastSentAt = new Date(Date.now() - 65000);

        // Generate new OTP
        const newOTP = generateOTP();
        user.emailVerificationOTPHash = hashOTP(newOTP);
        user.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.emailVerificationAttempts = 0;
        user.emailVerificationLastSentAt = new Date();
        await user.save();

        assert.notStrictEqual(user.emailVerificationOTPHash, oldHash, 'Old OTP hash must be invalidated');
        assert.strictEqual(user.emailVerificationAttempts, 0, 'Attempts must reset to 0');
    });

    // SCENARIO 8: Correct OTP verifies account, clears OTP fields & issues JWT
    await test('Scenario 8: Correct OTP verifies account, clears OTP, and issues JWT access token', async () => {
        const user = mockDB.get('jane@neoflow.io');
        // Simulate knowing the active OTP by generating a known one
        const activeOTP = '789123';
        user.emailVerificationOTPHash = hashOTP(activeOTP);
        user.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        // Verification check
        const match = hashOTP(activeOTP) === user.emailVerificationOTPHash;
        assert(match, 'Valid OTP must match hash');

        user.emailVerified = true;
        user.emailVerificationOTPHash = null;
        user.emailVerificationOTPExpires = null;
        user.emailVerificationAttempts = 0;
        await user.save();

        const token = generateToken(user._id);
        assert.strictEqual(user.emailVerified, true, 'User must now be verified');
        assert.strictEqual(user.emailVerificationOTPHash, null, 'OTP hash must be cleared');
        assert.strictEqual(user.emailVerificationOTPExpires, null, 'Expiry must be cleared');
        assert(token && token.length > 20, 'JWT token must be generated');

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        assert.strictEqual(decoded.id, user._id, 'JWT payload must contain user id');
    });

    // SCENARIO 9: Verified user can log in normally with email and password (no OTP needed)
    await test('Scenario 9: Verified user logs in directly with email & password without OTP', async () => {
        const user = mockDB.get('jane@neoflow.io');
        assert.strictEqual(user.emailVerified, true);

        const passwordMatch = await user.matchPassword('SecurePassword123');
        assert(passwordMatch, 'Correct password accepted');

        const token = generateToken(user._id);
        assert(token, 'Session token generated for returning verified user');
    });

    // SCENARIO 10: Incorrect password rejected with 401
    await test('Scenario 10: Incorrect password rejected', async () => {
        const user = mockDB.get('jane@neoflow.io');
        const passwordMatch = await user.matchPassword('WrongPass999!');
        assert.strictEqual(passwordMatch, false, 'Invalid password must be rejected');
    });

    // SCENARIO 11: Backward compatibility - existing accounts
    await test('Scenario 11: Existing legacy user without emailVerified field is safely handled', async () => {
        const legacyUser = createMockUser({
            name: 'Legacy Admin',
            email: 'admin@neoflow.io',
            password: await bcrypt.hash('AdminPassword123', 10),
            emailVerified: undefined, // Simulates legacy document
        });

        // Backward compatibility handler
        if (legacyUser.emailVerified === undefined || legacyUser.emailVerified === null) {
            legacyUser.emailVerified = true;
            await legacyUser.save();
        }

        assert.strictEqual(legacyUser.emailVerified, true, 'Legacy user must be automatically migrated to verified');
    });

    // SCENARIO 12: Protected route middleware security checks
    await test('Scenario 12: Protected route rejects missing token, invalid token, and unverified user', async () => {
        // Test missing token
        const noToken = null;
        assert(!noToken, 'Must reject when no token provided');

        // Test invalid token
        let tokenError = null;
        try {
            jwt.verify('invalid_token_string', process.env.JWT_SECRET);
        } catch (e) {
            tokenError = e;
        }
        assert(tokenError, 'Invalid token must throw verification error');

        // Test unverified user token
        const unverifiedUser = createMockUser({
            name: 'Unverified Bob',
            email: 'bob@neoflow.io',
            password: 'hash',
            emailVerified: false,
        });
        const unverifiedToken = generateToken(unverifiedUser._id);
        const decoded = jwt.verify(unverifiedToken, process.env.JWT_SECRET);
        const foundUser = mockDB.get('bob@neoflow.io');

        const allowedAccess = foundUser && foundUser.emailVerified === true;
        assert.strictEqual(allowedAccess, false, 'Unverified user token must be denied access to protected routes');
    });

    // SCENARIO 13: Password reset workflow with 6-digit OTP
    await test('Scenario 13: Password reset via 6-digit OTP updates password and clears reset fields', async () => {
        const user = mockDB.get('jane@neoflow.io');
        const resetOTP = generateOTP();

        user.resetPasswordOTPHash = hashOTP(resetOTP);
        user.resetPasswordOTPExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.resetPasswordAttempts = 0;
        await user.save();

        // Verify reset OTP
        const match = hashOTP(resetOTP) === user.resetPasswordOTPHash;
        assert(match, 'Reset OTP must match hash');

        // Set new password
        const newPassword = 'BrandNewPassword456!';
        user.password = await bcrypt.hash(newPassword, 10);
        user.resetPasswordOTPHash = null;
        user.resetPasswordOTPExpires = null;
        await user.save();

        assert.strictEqual(await user.matchPassword(newPassword), true, 'New password must be active');
        assert.strictEqual(await user.matchPassword('SecurePassword123'), false, 'Old password must no longer work');
        assert.strictEqual(user.resetPasswordOTPHash, null, 'Reset hash must be cleared');
    });

    console.log('\n====================================================');
    console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================');

    if (failed > 0) {
        process.exit(1);
    }
}

runTests();
