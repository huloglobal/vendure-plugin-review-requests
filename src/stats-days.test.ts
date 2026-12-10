// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 HULO Global Limited
import { describe, expect, it } from 'vitest';

import { ReviewRequestService } from './review-request.service';

/** `GET stats?days=abc` passed NaN into `INTERVAL ? DAY`; the window must always be a whole number of days in 1..365. */
function recording() {
    const params: any[][] = [];
    const rawConnection = { options: { type: 'mysql' }, async query(_sql: string, p: any[] = []) { params.push(p); return []; } };
    return { connection: { rawConnection } as any, params };
}

describe('stats days window', () => {
    it.each([
        [Number('abc'), 30], [NaN, 30], [Infinity, 30], [0, 1], [-5, 1], [7.9, 7], [9999, 365],
    ])('days=%s queries %s days', async (days, expected) => {
        const db = recording();
        await new ReviewRequestService(db.connection).stats(days as number);
        expect(db.params[0][0]).toBe(expected);
        expect(db.params[1][0]).toBe(expected);
    });
});
