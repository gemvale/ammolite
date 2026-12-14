import type { Logger } from "@ammolite/integration/log";
import type { Runtime } from "@ammolite/integration/runtime";
import type { Format, Partial } from "ts-vista";
import type { UnpluginOptions } from "unplugin";
import type { Asset, Compilation, Compiler, PathData } from "webpack";

import type { OutputOptions } from "#/@types/options";
import type { Output } from "#/functions/output";
import type { GetHashContent } from "#/functions/webpack/hash";

import * as Path from "node:path";

import { getOutput } from "#/functions/output";
import { createGetHashContent } from "#/functions/webpack/hash";
import { normalizePath } from "#/functions/webpack/normalize";
import { pickAsset } from "#/functions/webpack/pick";

type CompleteEmitPluginOptions = {
    logger: Logger;
    name: string;
    emit: boolean;
    runtime: Runtime;
    output: OutputOptions;
};

type EmitPluginOptions = Format<Partial<CompleteEmitPluginOptions, "output">>;

const emitPlugin = ({
    name: rawName,
    emit,
    runtime,
    output: rawOutput,
}: EmitPluginOptions): UnpluginOptions[] => {
    const name = `${rawName}/emit` as const;

    const output: Output = getOutput({
        output: rawOutput,
    });

    const emitAsset = (compiler: Compiler): void => {
        const { Compilation: WebpackCompilation, WebpackError } =
            compiler.webpack;
        const { RawSource } = compiler.webpack.sources;

        compiler.hooks.make.tap(name, (compilation: Compilation): void => {
            const getHashContent: GetHashContent = createGetHashContent({
                compiler,
                compilation,
            });

            compilation.hooks.processAssets.tapPromise(
                {
                    name,
                    stage: WebpackCompilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
                },
                async (): Promise<void> => {
                    try {
                        // no emit
                        if (!emit) return void 0;

                        const css: string = await runtime.getAllCSS();

                        const contentHash: string = getHashContent(css);

                        const out: string = normalizePath(
                            output.dir !== void 0 && output.dir !== ""
                                ? Path.posix.join(output.dir, output.name)
                                : output.name,
                        );

                        const data: PathData = {
                            filename: out,
                            contentHash,
                            chunk: {
                                id: out,
                                name: output.name,
                                hash: contentHash,
                            },
                        };

                        const { path: assetPath, info: assetInfo } =
                            compilation.getPathWithInfo(out, data);

                        const assets: Readonly<Asset>[] =
                            compilation.getAssets();

                        const asset: Asset | undefined = pickAsset({
                            assets,
                            output,
                        });

                        if (asset) {
                            const previous: string = asset.source
                                .source()
                                .toString();

                            const nextSource: string = `${previous}${css}`;

                            compilation.updateAsset(
                                asset.name,
                                new RawSource(nextSource),
                            );

                            return void 0;
                        }

                        compilation.emitAsset(
                            assetPath,
                            new RawSource(css),
                            assetInfo,
                        );
                    } catch (er: unknown) {
                        if (er instanceof WebpackError) {
                            compilation.errors.push(er);
                        } else {
                            compilation.errors.push(
                                new WebpackError(String(er)),
                            );
                        }
                    }
                },
            );
        });
    };

    return [
        {
            name,
            webpack(compiler: Compiler) {
                emitAsset(compiler);
            },
            // @ts-expect-error compiler type unmatched
            rspack(compiler: Compiler) {
                emitAsset(compiler);
            },
        },
    ];
};

export type { EmitPluginOptions };
export { emitPlugin };
