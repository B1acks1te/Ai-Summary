import { Controller, Get } from '@nestjs/common';
import { ScrapeRepository } from 'src/dao/scrape.repository';

/**
 * Read-only JSON feed of the RAW MetService data this tool has already
 * scraped. Nothing here is AI-generated: the issued watches/warnings come
 * straight from the MetService CAP feed and the outlooks are the scraped
 * outlook text. It exists so other internal tools (e.g. the NGMC call form)
 * can show "what is in force" without scraping this tool's web page.
 */
@Controller()
export class FeedController {
  constructor(private readonly scrapeRepository: ScrapeRepository) {}

  @Get('feed')
  async feed() {
    try {
      const now = Date.now();
      const [alertsDoc, severe, thunder] = await Promise.all([
        this.scrapeRepository.findLatestIssuedAlerts(),
        this.scrapeRepository.findLatestSevereWeatherOutlook(),
        this.scrapeRepository.findLatestThunderstormOutlook(),
      ]);

      const alerts = (alertsDoc?.entries ?? [])
        .filter((e) => e._status !== 'removed')
        .filter((e) => {
          const exp = Date.parse(e.expires);
          return Number.isNaN(exp) || exp > now; // keep when expiry is unknown
        })
        .map((e) => ({
          id: e.id,
          event: e.event,
          headline: e.headline,
          colour: e.ColourCode ?? null,
          severity: e.severity,
          urgency: e.urgency,
          certainty: e.certainty,
          onset: e.onset,
          expires: e.expires,
          areaDesc: e.areaDesc,
          description: e.description,
          chanceOfUpgrade: e.ChanceOfUpgrade ?? null,
          status: e._status || '',
        }));

      return {
        ok: true,
        generatedAt: new Date(now).toISOString(),
        alertsUpdatedAt: alertsDoc?.updatedAtISO ?? null,
        alerts,
        severeWeatherOutlook: severe
          ? { issuedDate: severe.issuedDate, items: severe.outlookItems }
          : null,
        thunderstormOutlook: thunder ? { items: thunder.items } : null,
      };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }
}
