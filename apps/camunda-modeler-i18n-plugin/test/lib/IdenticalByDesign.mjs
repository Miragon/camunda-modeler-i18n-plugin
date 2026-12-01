/**
 * Values that are meant to stay identical to their English key.
 *
 * "Untranslated" is measured as `value === key`, which cannot tell a missing
 * translation from a word that is the same in both languages (`Name` in German,
 * `Documentation` in French), a product name (`Tasklist`), a technical
 * identifier (`collectEntries`) or a format string (`{label} {message}`). Each
 * value confirmed as intentional is recorded here, so the metric counts only
 * real gaps and the ratchet catches a genuine regression.
 *
 * The fixture maps a locale to its confirmed keys; `*` holds keys identical in
 * every locale.
 */

import { IDENTICAL_BY_DESIGN_FILE } from './paths.mjs';
import { readJson } from './utils/readJson.mjs';

const EVERY_LOCALE = '*';

export default class IdenticalByDesign {
    #keysByLocale;

    /** @param {Record<string, string[]>} keysByLocale */
    constructor(keysByLocale) {
        this.#keysByLocale = new Map(
            Object.entries(keysByLocale).map(([locale, keys]) => [locale, new Set(keys)]),
        );
    }

    static load() {
        return new IdenticalByDesign(readJson(IDENTICAL_BY_DESIGN_FILE, {}));
    }

    /** Whether `key` is confirmed to stay identical to English in `locale`. */
    allows(locale, key) {
        return this.#isListedFor(EVERY_LOCALE, key) || this.#isListedFor(locale, key);
    }

    /**
     * Entries that no longer describe the data: the key is gone, or its value has
     * since been translated. Left in place, they would hide a later regression of
     * that key, so they must be removed.
     *
     * @param {Record<string, Record<string, string>>} dictionaries
     * @param {string} reference the locale whose identity mapping is skipped
     * @returns {{ locale: string, key: string }[]}
     */
    staleEntries(dictionaries, reference) {
        const translatedLocales = Object.keys(dictionaries).filter(
            (locale) => locale !== reference,
        );

        return [...this.#keysByLocale].flatMap(([listedLocale, keys]) => {
            const locales = listedLocale === EVERY_LOCALE ? translatedLocales : [listedLocale];

            return [...keys].flatMap((key) =>
                locales
                    .filter((locale) => dictionaries[locale]?.[key] !== key)
                    .map((locale) => ({ locale, key })),
            );
        });
    }

    #isListedFor(locale, key) {
        return this.#keysByLocale.get(locale)?.has(key) ?? false;
    }
}
