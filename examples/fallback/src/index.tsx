import type * as React from "react";

import { style } from "ammolite";

const App = (): React.JSX.Element => {
    return <div className={container} />;
};

const container: string = style({
    display: ["flex", "grid"],
});

export { App };
