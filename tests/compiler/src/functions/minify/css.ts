import type { AcceptedPlugin } from "postcss";

import { Processor } from "postcss";
import { default as minify } from "postcss-minify";

type MinifyCSSOptions = {
    source: string;
};

type MinifyCSSResult = {
    code: string;
};

const minifyCSS = (options: MinifyCSSOptions): MinifyCSSResult => {
    const processor: Processor = new Processor([minify as AcceptedPlugin]);

    const { css } = processor.process(options.source).sync();

    return {
        code: css,
    };
};

export type { MinifyCSSResult };
export { minifyCSS };
