import { Test, TestingModule } from '@nestjs/testing';
import { ScrapeRepository } from 'src/dao/scrape.repository';
import { AiGenerateService } from './ai-generate.service';

describe('AiGenerateService', () => {
  let service: AiGenerateService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiGenerateService,
        { provide: ScrapeRepository, useValue: {} },
      ],
    }).compile();

    service = module.get<AiGenerateService>(AiGenerateService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
