import type { Logger } from "@ammolite/integration/log";
import type { Format } from "ts-vista";
import type { UnpluginOptions } from "unplugin";
import type { UserConfig } from "vite";

import { toMerged } from "es-toolkit";

const WATCH_IGNORED_PATTERN = "!**/node_modules/.ammolite/**" as const;

type CompleteWatchPluginOptions = {
    logger: Logger;
    name: string;
};

type WatchConfigPluginOptions = Format<CompleteWatchPluginOptions>;

const config = (userConfig: UserConfig): UserConfig => {
    return toMerged(userConfig, {
        server: {
            watch: {
                ignored: [WATCH_IGNORED_PATTERN],
            },
        },
    });
};

const watchConfigPlugin = ({
    name,
}: WatchConfigPluginOptions): UnpluginOptions[] => {
    return [
        {
            name: `${name}/watch-config`,
            vite: {
                config,
            },
            farm: {
                config,
            },
        },
    ];
};

export type { WatchConfigPluginOptions };
export { watchConfigPlugin };
