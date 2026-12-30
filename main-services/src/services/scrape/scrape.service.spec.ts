import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { ScrapeRepository } from 'src/dao/scrape.repository';
import { AiGenerateService } from '../ai-generate/ai-generate.service';
import { ScrapeService } from './scrape.service';

// Never send real channel messages from a test.
jest.mock('ably', () => ({
  Rest: jest.fn(() => ({
    channels: { get: () => ({ publish: jest.fn() }) },
  })),
}));

describe('ScrapeService', () => {
  let service: ScrapeService;
  let scrapeRepository: {
    findLatestSevereWeatherOutlook: jest.Mock;
    insertSevereWeatherOutlook: jest.Mock;
  };
  let aiGenerate: { generateSevereWeatherOutlookSummary: jest.Mock };

  beforeEach(async () => {
    scrapeRepository = {
      findLatestSevereWeatherOutlook: jest.fn(),
      insertSevereWeatherOutlook: jest
        .fn()
        .mockResolvedValue({ insertedId: 'new-id' }),
    };
    aiGenerate = { generateSevereWeatherOutlookSummary: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScrapeService,
        {
          provide: ScrapeRepository,
          useValue: scrapeRepository,
        },
        { provide: AiGenerateService, useValue: aiGenerate },
      ],
    }).compile();

    service = module.get<ScrapeService>(ScrapeService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('saves a new severe weather outlook and asks for a summary', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    scrapeRepository.findLatestSevereWeatherOutlook.mockResolvedValue(null);

    const fetchMock = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        issuedDate: '2026-03-27',
        outlookItems: [{ date: '2026-03-27', outlook: 'Sunny' }],
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await service.updateSevereWeatherOutlook();

    expect(scrapeRepository.insertSevereWeatherOutlook).toHaveBeenCalledWith({
      issuedDate: '2026-03-27',
      outlookItems: [{ date: '2026-03-27', outlook: 'Sunny' }],
      insertedAt: expect.any(Date),
    });
    expect(
      aiGenerate.generateSevereWeatherOutlookSummary,
    ).toHaveBeenCalledWith('new-id', expect.any(String));
    expect(logSpy).toHaveBeenCalled();
  });

  it('logs up-to-date when repository reports unchanged', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    scrapeRepository.findLatestSevereWeatherOutlook.mockResolvedValue({
      issuedDate: '2026-03-27',
    });

    const fetchMock = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({
        issuedDate: '2026-03-27',
        outlookItems: [{ date: '2026-03-27', outlook: 'Cloudy' }],
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await service.updateSevereWeatherOutlook();

    expect(scrapeRepository.insertSevereWeatherOutlook).not.toHaveBeenCalled();
    expect(
      aiGenerate.generateSevereWeatherOutlookSummary,
    ).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalled();
  });

  it('does not upsert and logs error for invalid payload', async () => {
    const errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();

    const fetchMock = jest.fn().mockResolvedValue({
      json: jest.fn().mockResolvedValue({ issuedDate: '2026-03-27' }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await service.updateSevereWeatherOutlook();

    expect(scrapeRepository.insertSevereWeatherOutlook).not.toHaveBeenCalled();
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining('Invalid severe weather outlook payload:'),
    );
  });
});
