import { defineConfig } from "@apst/oxlint";
import { commonPreset } from "@apst/oxlint/presets/common";
import { jsxPreset } from "@apst/oxlint/presets/jsx";
import { nextPreset } from "@apst/oxlint/presets/next";
import { nodePreset } from "@apst/oxlint/presets/node";
import { reactPreset } from "@apst/oxlint/presets/react";
import { vitestPreset } from "@apst/oxlint/presets/vitest";

export default defineConfig(
    {
        options: {
            typeAware: true,
            typeCheck: true,
        },
        overrides: [
            {
                files: ["**/*.test.ts"],
                rules: {
                    // Tests assert through shared helpers.
                    "vitest/expect-expect": [
                        "warn",
                        {
                            assertFunctionNames: [
                                "expect",
                                "assertBuiltCss",
                                "assertBuiltJs",
                                "assertBuiltPageHtml",
                            ],
                        },
                    ],
                },
            },
        ],
    },
    [
        // Foundation
        commonPreset(),
        // Environment
        nodePreset(),
        // Framework
        jsxPreset(),
        reactPreset(),
        nextPreset(),
        // Test
        vitestPreset(),
    ],
);
