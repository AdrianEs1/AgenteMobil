import { z } from 'zod';
import { MessageSchema } from './Message';

export const ConversationSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  title: z.string().optional(),
  created_at: z.string(),
  messages: z.array(MessageSchema).optional(),
});

export type Conversation = z.infer<typeof ConversationSchema>;