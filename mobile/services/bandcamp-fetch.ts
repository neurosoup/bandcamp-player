import { isBandcampUrl } from '@shared/bandcamp-cookie-guard';

export async function bandcampFetch(url: string, init: RequestInit = {}): Promise<Response> {
    if (!init.headers || isBandcampUrl(url)) return fetch(url, init);

    const headers = new Headers(init.headers);
    headers.delete('Cookie');
    return fetch(url, { ...init, headers });
}
