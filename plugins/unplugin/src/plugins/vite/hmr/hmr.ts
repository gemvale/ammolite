/// <reference types="vite/client" />

import type { ViteHotContext } from "vite/types/hot.js";

const PREFIX = "ammolite" as const;

const hot: ViteHotContext | undefined = import.meta.hot;

if (hot) {
    // style
    hot.on(`${PREFIX}:style`, (data: string): void => {
        // only inject on client
        if (typeof window === "undefined") return void 0;

        console.log(`[${PREFIX}] updating...`);

        let style: Element | null = document.querySelector(`style[${PREFIX}]`);

        if (!style) {
            style = document.createElement("style");
            style.setAttribute(PREFIX, "");
            style.setAttribute("type", "text/css");
            document.head.appendChild(style);
        }

        style.textContent = data;

        console.log(`[${PREFIX}] updated.`);
    });

    // init
    hot.send(`${PREFIX}:init`);
} else {
    console.error(`[${PREFIX}] failed to initialize Vite HMR.`);
    console.error(`[${PREFIX}] ${PREFIX} requires Vite HMR to inject styles.`);
}
