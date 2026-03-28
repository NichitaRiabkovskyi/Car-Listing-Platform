import type { Request, Response } from 'express';
import { HealthService } from './health.service';
import { HealthCheckResponse } from '../common/interfaces/api-response.interface';
export declare class HealthController {
    private readonly healthService;
    constructor(healthService: HealthService);
    check(req: Request, res: Response): Promise<Response<HealthCheckResponse>>;
}
