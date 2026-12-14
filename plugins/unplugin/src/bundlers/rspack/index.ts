import type { Plugin } from "#/bundlers/rspack/create";

import { createPlugin } from "#/bundlers/rspack/create";

const plugin: Plugin = createPlugin();

export type { InputOptions, OutputOptions } from "#/@types/options";
export type { PluginOptions } from "#/bundlers/rspack/create";
export { plugin as AmmolitePlugin };
