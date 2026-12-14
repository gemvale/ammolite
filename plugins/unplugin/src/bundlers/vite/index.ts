import type { Plugin } from "#/bundlers/vite/create";

import { createPlugin } from "#/bundlers/vite/create";

const plugin: Plugin = createPlugin();

export {
    type InputOptions,
    type OutputOptions,
    type PluginOptions,
} from "#/@types/options";
export { plugin as ammolite };
