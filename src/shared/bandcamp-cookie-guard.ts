export function isBandcampUrl(value: string): boolean {
    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();
        return (
            url.protocol === 'https:' &&
            !url.username &&
            !url.password &&
            (host === 'bandcamp.com' || host.endsWith('.bandcamp.com'))
        );
    } catch {
        return false;
    }
}
