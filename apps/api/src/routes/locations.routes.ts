import { Router } from 'express';
import { LocationQuerySchema } from '../contracts/location.contract';
import type { LocationsResponse } from '../contracts/location.contract';
import type { LocationService } from '../services/location.service';
import { asyncHandler } from '../utils/async-handler';

export function locationsRouter(service: LocationService): Router {
  const router = Router();
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const { query } = LocationQuerySchema.parse(req.query);
      const items = await service.search(query);
      const body: LocationsResponse = { items };
      res.json(body);
    }),
  );
  return router;
}
