import { Test, TestingModule } from '@nestjs/testing';
import { ScrapeRepository } from 'src/dao/scrape.repository';
import { AiGenerateService } from 'src/services/ai-generate/ai-generate.service';
import { AppService } from 'src/services/app.service';
import { ScrapeService } from 'src/services/scrape/scrape.service';
import { AppController } from './app.controller';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: ScrapeService, useValue: {} },
        { provide: AiGenerateService, useValue: {} },
        { provide: ScrapeRepository, useValue: {} },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});
