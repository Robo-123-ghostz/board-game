import { z } from 'zod';

export const createRoomSchema = z.object({
  playerName: z
    .string()
    .min(1, { message: 'กรุณากรอกชื่อผู้เล่น' })
    .max(20, { message: 'ชื่อผู้เล่นต้องไม่เกิน 20 ตัวอักษร' })
    .trim(),
});

export const joinRoomSchema = z.object({
  roomCode: z
    .string()
    .min(1, { message: 'กรุณากรอกรหัสห้อง' })
    .length(5, { message: 'รหัสห้องต้องมี 5 ตัวอักษร' })
    .transform((val) => val.toUpperCase().trim()),
  playerName: z
    .string()
    .min(1, { message: 'กรุณากรอกชื่อผู้เล่น' })
    .max(20, { message: 'ชื่อผู้เล่นต้องไม่เกิน 20 ตัวอักษร' })
    .trim(),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type JoinRoomInput = z.infer<typeof joinRoomSchema>;
