import { z } from '../openapi/zod';

export const LocationQuerySchema = z.object({
  query: z.string().trim().min(2).max(100).openapi({ example: 'Chicago' }),
});

export const LocationCandidateSchema = z.object({
  id: z.string().openapi({ example: '41.8781:-87.6298:US:Illinois:Chicago' }),
  name: z.string().openapi({ example: 'Chicago' }),
  state: z.string().nullable().openapi({ example: 'Illinois' }),
  country: z.string().openapi({ example: 'US' }),
  lat: z.number().openapi({ example: 41.8781 }),
  lon: z.number().openapi({ example: -87.6298 }),
  label: z.string().openapi({ example: 'Chicago, Illinois, US' }),
});

export const LocationsResponseSchema = z.object({
  items: z.array(LocationCandidateSchema),
});

export type LocationCandidate = z.infer<typeof LocationCandidateSchema>;
export type LocationsResponse = z.infer<typeof LocationsResponseSchema>;
