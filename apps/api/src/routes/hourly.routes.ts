import { Router } from 'express';
import { HourlyQuerySchema } from '../contracts/hourly.contract';
import type { WeatherService } from '../services/weather.service';
import { asyncHandler } from '../utils/async-handler';

export function hourlyRouter(service: WeatherService): Router {
  const router = Router();
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const { lat, lon, units, cursor, limit } = HourlyQuerySchema.parse(req.query);
      const page = await service.getHourly(lat, lon, units, cursor, limit);
      res.json(page);
    }),
  );
  return router;
}
