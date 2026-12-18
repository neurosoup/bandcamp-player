// @vitest-environment node
import { describe, it, expect } from 'vitest';
import type { InternalAxiosRequestConfig } from 'axios';
import { ScraperService } from './scraper.service';
import type { AuthService } from './auth.service';
import { isBandcampUrl } from '../../shared/bandcamp-cookie-guard';

async function sentHeaders(url: string): Promise<Record<string, unknown>> {
    const scraper = new ScraperService({} as AuthService);
    const http = scraper['http'];
    let captured: InternalAxiosRequestConfig | undefined;
    http.defaults.adapter = async (config) => {
        captured = config;
        return { data: '', status: 200, statusText: 'OK', headers: {}, config };
    };
    await http.get(url, { headers: { Cookie: 'identity=secret; session=secret' } });
    return captured!.headers.toJSON();
}

describe('Bandcamp cookie guard', () => {
    it.each([
        'https://bandcamp.com/user',
        'https://artist.bandcamp.com/album/x',
    ])('keeps the Cookie header for %s', async (url) => {
        expect((await sentHeaders(url)).Cookie).toBe('identity=secret; session=secret');
    });

    it.each([
        'https://music.example.com/album/x',
        'https://bandcamp.com.evil.example/x',
        'https://evilbandcamp.com/x',
        'http://bandcamp.com/x',
        'https://bandcamp.com@evil.example/x',
        'not a url',
    ])('drops the Cookie header for %s', async (url) => {
        expect((await sentHeaders(url)).Cookie).toBeUndefined();
    });

    it('classifies URLs', () => {
        expect(isBandcampUrl('https://f4.bcbits.com/img/a1_10.jpg')).toBe(false);
        expect(isBandcampUrl('https://Artist.Bandcamp.com/')).toBe(true);
    });
});
