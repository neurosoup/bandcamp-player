import { describe, expect, it } from 'vitest';
import { redactLogText } from './log-redaction';

describe('redactLogText', () => {
    it('strips query strings from URLs, including Last.fm callback tokens and signed stream URLs', () => {
        expect(redactLogText('Found callback URL: http://localhost:41234/lastfm-callback?token=abc123'))
            .toBe('Found callback URL: http://localhost:41234/lastfm-callback?[redacted]');
        expect(redactLogText('Final stream URL: https://t4.bcbits.com/stream/h/mp3-128/1?p=0&token=1_abc'))
            .toBe('Final stream URL: https://t4.bcbits.com/stream/h/mp3-128/1?[redacted]');
    });

    it('redacts identity cookie JSON and cookie headers', () => {
        expect(redactLogText('{"fan_id":12345,"id":"x"}')).not.toContain('12345');
        expect(redactLogText('Cookie: identity=abc; BACKENDID3=def')).toBe('Cookie: [redacted]');
        expect(redactLogText('identity=secretvalue rest')).toBe('identity=[redacted] rest');
    });

    it('redacts fan, user and cache identifiers in the formats the services log', () => {
        const out = redactLogText(
            'userId=987654, cacheId=fan-987654, fanIdFromCookie=555666 | activeFanId: 111222 | fan 333444 | fan_id 777888 from profile',
        );
        expect(out).not.toMatch(/\d{6}/);
        expect(out).toContain('from profile');
    });

    it('leaves ordinary messages untouched', () => {
        const msg = '[PlayerService] Starting playback for: Some Track (3 of 12) at 1:30';
        expect(redactLogText(msg)).toBe(msg);
        expect(redactLogText('Offline mode: skipping Bandcamp profile fetch')).toBe('Offline mode: skipping Bandcamp profile fetch');
    });
});
