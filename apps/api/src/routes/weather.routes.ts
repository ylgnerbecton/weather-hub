import { Router } from 'express';
import { WeatherQuerySchema } from '../contracts/weather.contract';
import type { WeatherService } from '../services/weather.service';
import { asyncHandler } from '../utils/async-handler';

export function weatherRouter(service: WeatherService): Router {
  const router = Router();
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const { lat, lon, units } = WeatherQuerySchema.parse(req.query);
      const report = await service.getReport(lat, lon, units);
      res.json(report);
    }),
  );
  return router;
}
