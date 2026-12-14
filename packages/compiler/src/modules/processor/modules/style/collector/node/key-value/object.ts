import type { ObjectExpression, Program } from "oxc-parser";

import type { StyleNodePlan } from "##/processor/style/@types";
import type { CollectStyleNodePlans } from "##/processor/style/collector/node/key-value";
import type { CompilerContext } from "#/contexts/compiler";

type HandleObjectValueOptions = {
    context: CompilerContext;
    program: Program;
    selectors: readonly string[];
    key: string;
    object: ObjectExpression;
    collectStyleNodePlans: CollectStyleNodePlans;
};

type HandleObjectValueResult = {
    plans: StyleNodePlan[];
};

const handleObjectValue = (
    options: HandleObjectValueOptions,
): HandleObjectValueResult => {
    const selectors: string[] = [...options.selectors];

    selectors.push(options.key);

    const { plans } = options.collectStyleNodePlans({
        context: options.context,
        program: options.program,
        selectors,
        object: options.object,
    });

    return {
        plans,
    };
};

export type { HandleObjectValueOptions, HandleObjectValueResult };
export { handleObjectValue };
