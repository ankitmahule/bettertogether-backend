const { z } = require('zod');
const email = z.string().trim().email('Enter a valid email address').max(254).toLowerCase();
const password = z.string().min(8, 'Password must have at least 8 characters').max(128);
const username = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, 'Username must be 3-30 lowercase letters, numbers, or underscores');
const registerSchema = z.object({ name: z.string().trim().min(2, 'Name must have at least 2 characters').max(80), username: username.optional(), email, password: password.regex(/[A-Za-z]/, 'Password must contain a letter').regex(/\d/, 'Password must contain a number') });
const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required').max(128) });
const updateProfileSchema = z.object({ name: z.string().trim().min(2).max(80).optional(), username: username.optional(), avatarUrl: z.string().trim().url().max(2048).or(z.literal('')).optional(), bio: z.string().trim().max(500).optional(), interests: z.array(z.string().trim().min(1).max(40)).max(12).optional() }).refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one profile field' });
module.exports = { registerSchema, loginSchema, updateProfileSchema };
