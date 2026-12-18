const REDACTED = '[redacted]';

const URL_QUERY = /(\b[a-z][a-z0-9+.-]*:\/\/[^\s"'<>?#]+)\?[^\s"'<>#]*/gi;
const AUTH_HEADER = /\b(Cookie|Set-Cookie|Authorization):[^\r\n]*/gi;
const SECRET_PAIR = /\b(identity|BACKENDID\d*|client_id|sk|api_sig|token|access_token|session_?key|lastfmSessionKey)(["']?\s*[=:]\s*)("[^"]*"|[^\s;,&"'}]+)/gi;
const ID_PAIR = /\b(fan_?id|fanIdFromCookie|activeFanId|userId|cacheId)(["']?\s*[=:]\s*)("[^"]*"|[^\s,;)}\]"']+)/gi;
const ID_SPACED = /\b(fan_?id|fan)(\s+)\d{3,}\b/gi;

export function redactLogText(text: string): string {
    return text
        .replace(URL_QUERY, `$1?${REDACTED}`)
        .replace(AUTH_HEADER, `$1: ${REDACTED}`)
        .replace(SECRET_PAIR, `$1$2${REDACTED}`)
        .replace(ID_PAIR, `$1$2${REDACTED}`)
        .replace(ID_SPACED, `$1$2${REDACTED}`);
}
