/**
 * Traditional Chinese stays Traditional.
 *
 * `zh-Hant` values were partly written in Simplified Chinese (`改變类型`,
 * `历史清理`), and nothing noticed: key parity and placeholders still hold. A
 * Han character outside Big5, the Traditional Chinese character set, is a
 * Simplified form (`历`, `发`, `变`) or a typo. The set comes from the
 * runtime's own Big5 decoder, so there is no character list to maintain.
 *
 * Big5 also holds characters that are valid in both scripts (`于`, `余`, `台`),
 * so a Simplified `于` where `於` is meant still needs a reviewer's eye.
 */

import { describe, it, expect } from 'vitest';

import { dictionaries } from '../src/languages/index.js';

const big5Characters = (): Set<string> => {
    const decoder = new TextDecoder('big5');
    const characters = new Set<string>();
    for (let lead = 0x81; lead <= 0xfe; lead++) {
        for (let trail = 0x40; trail <= 0xfe; trail++) {
            if (trail > 0x7e && trail < 0xa1) continue;
            for (const character of decoder.decode(new Uint8Array([lead, trail]))) {
                if (character !== '�') characters.add(character);
            }
        }
    }
    return characters;
};

describe('zh-Hant script', () => {
    it('writes every Han character in Traditional Chinese', () => {
        const big5 = big5Characters();
        const offenders = Object.entries(dictionaries['zh-Hant'])
            .map(([key, value]) => ({
                key,
                value,
                outside: [...value.matchAll(/\p{Script=Han}/gu)]
                    .map(([character]) => character)
                    .filter((character) => !big5.has(character)),
            }))
            .filter(({ outside }) => outside.length > 0)
            .map(
                ({ key, value, outside }) =>
                    `${key} → ${value} (${[...new Set(outside)].join('')})`,
            );

        expect(offenders, 'Simplified characters in zh-Hant').toEqual([]);
    });
});
