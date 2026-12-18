import { afterEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { sha256 } from 'js-sha256';
import { remoteConfigService } from './remote-config.service';

interface ConfigJson {
    version: string;
    endpoints: Record<string, unknown>;
    lastfm: Record<string, unknown>;
}

const bundled = JSON.parse(fs.readFileSync(path.join(__dirname, '../../remote-config.json'), 'utf8')) as ConfigJson;

function stubFetch(config: unknown) {
    const text = JSON.stringify(config);
    const fetchMock = vi.fn(async (url: string) => ({
        ok: true,
        text: async () => (String(url).endsWith('.hash') ? sha256(text) : text),
    }));
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
}

describe('RemoteConfigService', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('never fetches automatically', async () => {
        const fetchMock = stubFetch({ ...bundled, version: '7.7.7' });
        remoteConfigService.get();
        await remoteConfigService.fetchLatestConfig();
        expect(fetchMock).not.toHaveBeenCalled();
        expect(remoteConfigService.get().version).toBe(bundled.version);
    });

    it.each([
        ['an unrelated host', (c) => { c.endpoints.collectionItemsApi = 'https://evil.example/api'; }],
        ['a lookalike host', (c) => { c.endpoints.radioListApi = 'https://bandcamp.com.evil.example/list'; }],
        ['plain http', (c) => { c.endpoints.wishlistItemsApi = 'http://bandcamp.com/api'; }],
        ['embedded credentials', (c) => { c.endpoints.bandcampPlaylistsApi = 'https://bandcamp.com@evil.example/p'; }],
        ['a non-string endpoint', (c) => { c.endpoints.radioShowWeb = 42; }],
        ['a foreign Last.fm API URL', (c) => { c.lastfm.apiUrl = 'https://evil.example/2.0/'; }],
        ['a foreign Last.fm auth URL', (c) => { c.lastfm.authUrl = 'https://evil.example/auth'; }],
    ] satisfies Array<[string, (config: ConfigJson) => void]>)('rejects a manually fetched config with %s', async (_name, mutate) => {
        vi.spyOn(console, 'error').mockImplementation(() => { });
        const hostile = structuredClone(bundled);
        hostile.version = '8.8.8';
        mutate(hostile);
        stubFetch(hostile);

        await remoteConfigService.fetchLatestConfig(true);

        expect(remoteConfigService.get().version).toBe(bundled.version);
    });

    it('applies an allowlisted config on manual fetch from the fork', async () => {
        vi.spyOn(console, 'log').mockImplementation(() => { });
        const fetchMock = stubFetch({ ...bundled, version: '9.9.9' });

        await remoteConfigService.fetchLatestConfig(true);

        expect(fetchMock.mock.calls[0][0]).toContain('raw.githubusercontent.com/neurosoup/bandcamp-player/privacy/');
        expect(remoteConfigService.get().version).toBe('9.9.9');
    });
});
