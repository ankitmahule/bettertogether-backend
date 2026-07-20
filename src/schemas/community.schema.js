const { z } = require('zod');
const point = z.object({ longitude: z.coerce.number().min(-180).max(180), latitude: z.coerce.number().min(-90).max(90) });
const authorityUserIds = z.preprocess((value) => value === undefined ? [] : Array.isArray(value) ? value : [value], z.array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid authority selection')).max(50));
const issueSchema = z.object({ title: z.string().trim().min(5).max(160), description: z.string().trim().min(10).max(5000), category: z.enum(['roads', 'waste', 'water', 'safety', 'streetlight', 'environment', 'other']), location: point.optional(), address: z.string().trim().min(3, 'Enter the street, landmark, or locality for this issue').max(300), authorityUserIds });
const issueStatusSchema = z.object({ status: z.enum(['open', 'in_progress', 'resolved', 'closed']), note: z.string().trim().max(2000).optional() });
const meetingSchema = z.object({ title: z.string().trim().min(5).max(160), description: z.string().trim().max(3000).optional(), startsAt: z.coerce.date(), endsAt: z.coerce.date(), location: point.optional(), address: z.string().trim().max(300).optional(), capacity: z.coerce.number().int().min(1).max(10000).optional() }).refine((v) => v.endsAt > v.startsAt, { message: 'End time must be after start time', path: ['endsAt'] });
const locationSchema = point.extend({ address: z.string().trim().max(300).optional() });
const inviteSchema = z.object({ userIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).min(1).max(100) }); const responseSchema = z.object({ status: z.enum(['accepted', 'declined', 'maybe']) });
module.exports = { issueSchema, issueStatusSchema, meetingSchema, inviteSchema, responseSchema, locationSchema };
