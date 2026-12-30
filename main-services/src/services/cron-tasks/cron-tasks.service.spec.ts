import { Test, TestingModule } from '@nestjs/testing';
import { ScrapeService } from '../scrape/scrape.service';
import { CronTasksService } from './cron-tasks.service';

describe('CronTasksService', () => {
  let service: CronTasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CronTasksService,
        { provide: ScrapeService, useValue: {} },
      ],
    }).compile();

    service = module.get<CronTasksService>(CronTasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
