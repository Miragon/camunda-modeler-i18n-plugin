/** Decodes a single- or double-quoted JS string literal; null when it is malformed. */
export function unquoteJsLiteral(literal) {
    try {
        if (literal.startsWith('"')) {
            return JSON.parse(literal);
        }
        // Reads escape pairs as one token, so an escaped quote or backslash is never re-escaped.
        const jsonBody = literal
            .slice(1, -1)
            .replace(/\\([\s\S])|"/g, (token, escaped) =>
                escaped === undefined || escaped === '"' ? '\\"' : escaped === "'" ? "'" : token,
            );
        return JSON.parse('"' + jsonBody + '"');
    } catch {
        return null;
    }
}
