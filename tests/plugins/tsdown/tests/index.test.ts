import type { CreatedPaths } from "@ammolite/test-core";

import * as Fsp from "node:fs/promises";
import * as Path from "node:path";

import {
    assertBuiltCss,
    assertBuiltJs,
    cleanupPluginArtifacts,
    createPaths,
} from "@ammolite/test-core";
import { ammolite } from "@ammolite/unplugin/rollup";
import { build } from "tsdown";
import { beforeAll, describe, expect, it } from "vitest";

const CWD: string = process.cwd();

const TEST_PATHS: CreatedPaths = createPaths(CWD);

const PATH_DIST: string = TEST_PATHS.dist;

beforeAll(async (): Promise<void> => {
    await cleanupPluginArtifacts(TEST_PATHS);
});

describe("tsdown test", (): void => {
    it("should build via tsdown", async (): Promise<void> => {
        await build({
            cwd: CWD,
            entry: "./src/index.ts",
            inputOptions: {
                experimental: {
                    attachDebugInfo: "none",
                },
            },
            outputOptions: {
                dir: PATH_DIST,
                entryFileNames: "[name].js",
                chunkFileNames: "[name].js",
                assetFileNames: "[name][extname]",
            },
            css: {
                fileName: "index.css",
            },
            plugins: [ammolite()],
            logLevel: "warn",
        });

        await expect(Fsp.access(PATH_DIST)).resolves.toBeUndefined();
    });

    it("should build JS file correctly", async (): Promise<void> => {
        const pathFile: string = Path.join(PATH_DIST, "index.js");

        await assertBuiltJs(pathFile, "const-only");
    });

    it("should build CSS file correctly", async (): Promise<void> => {
        const pathFile: string = Path.join(PATH_DIST, "index.css");

        await assertBuiltCss(pathFile);
    });

    it("should preserve original CSS file correctly", async (): Promise<void> => {
        const pathFile: string = Path.join(PATH_DIST, "index.css");

        const fileContent: string = await Fsp.readFile(pathFile, "utf-8");

        // body { font-family: Arial, Helvetica, sans-serif; }
        expect(fileContent).toMatch(/font-family:\s*Arial/);
    });
});
