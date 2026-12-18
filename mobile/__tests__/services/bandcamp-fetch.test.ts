import { bandcampFetch } from '../../services/bandcamp-fetch';

describe('bandcampFetch', () => {
    const fetchMock = jest.fn();

    beforeEach(() => {
        fetchMock.mockReset().mockResolvedValue({ ok: true });
        global.fetch = fetchMock;
    });

    it('passes the Cookie header through to Bandcamp hosts unchanged', async () => {
        const init = { headers: { Cookie: 'identity=secret', 'User-Agent': 'ua' } };
        await bandcampFetch('https://artist.bandcamp.com/album/x', init);
        expect(fetchMock).toHaveBeenCalledWith('https://artist.bandcamp.com/album/x', init);
    });

    it.each([
        'https://music.example.com/album/x',
        'https://bandcamp.com.evil.example/x',
        'http://bandcamp.com/x',
    ])('drops the Cookie header but keeps other headers for %s', async (url) => {
        await bandcampFetch(url, { headers: { Cookie: 'identity=secret', 'User-Agent': 'ua' }, method: 'POST' });

        const [calledUrl, calledInit] = fetchMock.mock.calls[0];
        const headers = new Headers(calledInit.headers);
        expect(calledUrl).toBe(url);
        expect(headers.get('Cookie')).toBeNull();
        expect(headers.get('User-Agent')).toBe('ua');
        expect(calledInit.method).toBe('POST');
    });
});
