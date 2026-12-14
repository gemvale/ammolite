import type { Plugin } from "#/bundlers/rollup/create";

import { createPlugin } from "#/bundlers/rollup/create";

const plugin: Plugin = createPlugin();

export type { InputOptions, OutputOptions } from "#/@types/options";
export type { PluginOptions } from "#/bundlers/rollup/create";
export { plugin as ammolite };
