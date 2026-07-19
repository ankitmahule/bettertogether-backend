const { z } = require('zod');
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource identifier');
const media = z.object({ url: z.string().trim().min(1).max(2048), type: z.enum(['image', 'video']) });
const postSchema = z.object({ content: z.string().trim().min(1).max(3000), imageUrl: z.string().trim().url().max(2048).or(z.literal('')).optional(), media: z.array(media).max(5).optional(), visibility: z.enum(['public', 'connections']).optional() });
const commentSchema = z.object({ content: z.string().trim().min(1).max(1000) });
const connectionActionSchema = z.object({ action: z.enum(['accept', 'decline']) });
module.exports = { objectId, postSchema, commentSchema, connectionActionSchema };
