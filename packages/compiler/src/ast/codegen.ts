import type { PrintOptions } from "esrap";
import type { Program } from "oxc-parser";

import { print } from "esrap";
import ts from "esrap/languages/ts";
import tsx from "esrap/languages/tsx";

/**
 * Source map class from `esrap`.
 */
type SourceMap = {
    version: number;
    sources: string[];
    names: string[];
    mappings: string;
    sourcesContent: string[];
    toString: () => string;
    toUrl: () => string;
};

const isString = (value: string | null): value is string => value !== null;

type PrintResult = {
    code: string;
    map: unknown;
};

const toSourceMap = (map: unknown): SourceMap => {
    const sourceMap: SourceMap = map as SourceMap;

    return {
        version: sourceMap.version,
        sources: sourceMap.sources.filter(isString),
        names: sourceMap.names,
        mappings: sourceMap.mappings,
        sourcesContent: sourceMap.sourcesContent.filter(isString),
        toString: sourceMap.toString,
        toUrl: sourceMap.toUrl,
    };
};

type CodegenOptions = {
    file: string;
    code?: string;
    program: Program;
};

type CodegenResult = {
    code: string;
    map: SourceMap;
};

const codegen = (options: CodegenOptions): CodegenResult => {
    const printOptions: PrintOptions = {
        sourceMapSource: options.file,
        sourceMapContent: options.code,
        sourceMapEncodeMappings: true,
        indent: "    ",
    };

    // tsx / jsx
    if (options.file.endsWith(".tsx") || options.file.endsWith(".jsx")) {
        const result: PrintResult = print(
            options.program,
            tsx(),
            printOptions,
        ) as PrintResult;

        return {
            code: result.code,
            map: toSourceMap(result.map),
        };
    }

    // ts / js
    const tsResult: PrintResult = print(
        options.program,
        ts(),
        printOptions,
    ) as PrintResult;

    return {
        code: tsResult.code,
        map: toSourceMap(tsResult.map),
    };
};

export type { CodegenOptions, CodegenResult, SourceMap };
export { codegen };
