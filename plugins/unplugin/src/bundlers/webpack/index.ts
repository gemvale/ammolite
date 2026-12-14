import type { Plugin } from "#/bundlers/webpack/create";

import { createPlugin } from "#/bundlers/webpack/create";

const plugin: Plugin = createPlugin();

export type { InputOptions, OutputOptions } from "#/@types/options";
export type { PluginOptions } from "#/bundlers/webpack/create";
export { plugin as AmmolitePlugin };
