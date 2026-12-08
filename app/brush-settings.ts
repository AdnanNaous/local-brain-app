import {z} from 'zod';
export const brushSettingsSchema=z.object({tip:z.enum(['ink','chisel','graphite','chalk','spray','wash','dots','ribbon']),spacing:z.number().min(.05).max(2),scatter:z.number().min(0).max(2),grain:z.number().min(.1).max(1),angle:z.number().min(-180).max(180),thinning:z.number().min(0).max(1),flow:z.number().min(.05).max(1)});
export type BrushSettings=z.infer<typeof brushSettingsSchema>;
export const defaultBrushSettings:BrushSettings={tip:'ink',spacing:.15,scatter:0,grain:.5,angle:45,thinning:.55,flow:1};
