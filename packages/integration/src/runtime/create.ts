import type {
    DynamicCompileOptions,
    PresetCompileOptions,
    CompileResult as RawCompileResult,
    SourceMap,
    UserCompileOptions,
} from "@ammolite/compiler";
import type { Format, Partial } from "ts-vista";

import { compile } from "@ammolite/compiler";
import { transformCssList } from "@ammolite/compiler/processor/css";
import { toMerged } from "es-toolkit";

import {
    INCLUDED_FUNCTIONS_DEFAULT,
    PACKAGE_NAME_DEFAULT,
} from "#/runtime/const";
import { getMD5 } from "#/runtime/hash";

type CacheValues = {
    hash: string;
    result: RawCompileResult;
};

type CompleteCreateRuntimeOptions = Format<
    PresetCompileOptions & UserCompileOptions
>;

type ResolvedOptions = CompleteCreateRuntimeOptions;

type CreateRuntimeOptions = Format<Partial<CompleteCreateRuntimeOptions>>;

type CompileOptions = DynamicCompileOptions;

type CompileResult = {
    code: string;
    css: string;
    map: SourceMap;
};

type GetCSSOptions = {
    file: string;
};

const OPTIONS_DEFAULT: ResolvedOptions = {
    bundler: {
        name: "unknown",
        version: "0.0.0",
    },
    packageName: PACKAGE_NAME_DEFAULT,
    includedFunctions: INCLUDED_FUNCTIONS_DEFAULT,
    cwd: process.cwd(),
    include: [],
    exclude: [],
    tsconfigPath: void 0,
};

const createRuntime = (coreOptions?: CreateRuntimeOptions) => {
    const coreOpts: ResolvedOptions = toMerged(
        OPTIONS_DEFAULT,
        coreOptions ?? {},
    );

    const cache: Map<string, CacheValues> = new Map();

    let cssCache: string = "";

    return {
        isImported: async (options: CompileOptions): Promise<boolean> => {
            const result: RawCompileResult | undefined = await compile(
                toMerged(coreOpts, options),
            );

            if (!result) return false;

            cache.set(options.file, {
                hash: getMD5(options.code),
                result,
            });

            return true;
        },
        compile: async (
            options: CompileOptions,
        ): Promise<CompileResult | undefined> => {
            if (cache.has(options.file)) {
                const vl: CacheValues | undefined = cache.get(options.file);

                if (vl && vl.hash === getMD5(options.code)) {
                    return {
                        code: vl.result.code,
                        css: vl.result.css,
                        map: vl.result.map,
                    };
                }
            }

            const result: RawCompileResult | undefined = await compile(
                toMerged(coreOpts, options),
            );

            if (!result) return void 0;

            cache.set(options.file, {
                hash: getMD5(options.code),
                result,
            });

            cssCache = "";

            return {
                code: result.code,
                css: result.css,
                map: result.map,
            };
        },
        getCSS: async (options: GetCSSOptions): Promise<string | undefined> => {
            if (cache.has(options.file)) {
                const vl: CacheValues | undefined = cache.get(options.file);

                if (vl) {
                    return vl.result.css;
                }
            }

            return void 0;
        },
        getAllCSS: async (): Promise<string> => {
            if (cssCache !== "") return cssCache;

            const cssList: string[] = [];

            cache.forEach((vl: CacheValues): void => {
                cssList.push(...vl.result.cssList);
            });

            const css: string = transformCssList(cssList).join("");

            cssCache = css;

            return css;
        },
    };
};

type Runtime = ReturnType<typeof createRuntime>;

export type { SourceMap } from "@ammolite/compiler";
export type { CompileOptions, CompileResult, CreateRuntimeOptions, Runtime };
export { createRuntime };
