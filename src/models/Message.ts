import { z } from 'zod';

export const MessageSchema = z.object({
  id: z.string().uuid(),
  conversation_id: z.string().uuid(),
  role: z.enum(['user', 'assistant', 'tool']),
  content: z.string(),
  tool_name: z.string().optional(),
  tool_result: z.record(z.string(), z.unknown()).optional(),
  created_at: z.string(),
});

export type Message = z.infer<typeof MessageSchema>;