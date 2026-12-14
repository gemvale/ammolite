import type { Plugin } from "#/create";

import { createPlugin } from "#/create";

const plugin: Plugin = createPlugin();

export {
    type InputOptions,
    type OutputOptions,
    type PluginOptions,
} from "#/@types/options";
export { plugin as pluginAmmolite };
