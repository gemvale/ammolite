import { merge } from "ammolite";
import { test } from "vitest";

import {
    mergeValuesLarge,
    mergeValuesNullable,
    mergeValuesSmall,
} from "#/index";

test("merge", async ({ bench }): Promise<void> => {
    await bench("merge-small", (): void => {
        merge(...mergeValuesSmall);
    }).run();

    await bench("merge-nullable", (): void => {
        merge(...mergeValuesNullable);
    }).run();

    await bench("merge-large", (): void => {
        merge(...mergeValuesLarge);
    }).run();
});
