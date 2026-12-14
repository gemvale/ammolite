import type { Expression, Program } from "oxc-parser";

import type { StyleNodePlan } from "##/processor/style/@types";
import type {
    CollectStyleNodePlansOptions,
    CollectStyleNodePlansResult,
} from "##/processor/style/collector/node";
import type { CompilerContext } from "#/contexts/compiler";

import { handleArrayValue } from "##/processor/style/collector/node/key-value/array";
import { handleIdentValue } from "##/processor/style/collector/node/key-value/ident";
import { handleLiteralValue } from "##/processor/style/collector/node/key-value/literal";
import { handleMemberValue } from "##/processor/style/collector/node/key-value/member";
import { handleObjectValue } from "##/processor/style/collector/node/key-value/object";
import { CompileError } from "#/errors/compile";

type CollectStyleNodePlans = (
    options: CollectStyleNodePlansOptions,
) => CollectStyleNodePlansResult;

type HandleKeyValueOptions = {
    context: CompilerContext;
    program: Program;
    selectors: readonly string[];
    key: string;
    value: Expression;
    handleKeyValues: HandleKeyValues;
    collectStyleNodePlans: CollectStyleNodePlans;
};

type HandleKeyValueResult = {
    plans: StyleNodePlan[];
};

type HandleKeyValue = (options: HandleKeyValueOptions) => HandleKeyValueResult;

const handleKeyValue: HandleKeyValue = (options) => {
    // display: "block";
    if (options.value.type === "Literal") {
        return handleLiteralValue({
            context: options.context,
            selectors: options.selectors,
            key: options.key,
            literal: options.value,
        });
    }
    // ".children": { ... }
    if (options.value.type === "ObjectExpression") {
        return handleObjectValue({
            ...options,
            object: options.value,
            collectStyleNodePlans: options.collectStyleNodePlans,
        });
    }
    // display: ["grid", "flex"] => display: "flex"; display: "grid";
    if (options.value.type === "ArrayExpression") {
        return handleArrayValue({
            ...options,
            array: options.value,
            handleKeyValues: options.handleKeyValues,
            collectStyleNodePlans: options.collectStyleNodePlans,
        });
    }
    // abc.efg.xyz
    if (options.value.type === "MemberExpression") {
        return handleMemberValue({
            ...options,
            member: options.value,
            handleKeyValue,
            handleKeyValues: options.handleKeyValues,
            collectStyleNodePlans: options.collectStyleNodePlans,
        });
    }
    // external variable
    if (options.value.type === "Identifier") {
        return handleIdentValue({
            ...options,
            ident: options.value,
            handleKeyValue,
            handleKeyValues: options.handleKeyValues,
            collectStyleNodePlans: options.collectStyleNodePlans,
        });
    }
    // as ...
    if (options.value.type === "TSAsExpression") {
        return handleKeyValue({
            ...options,
            value: options.value.expression,
        });
    }

    throw new CompileError({
        context: options.context,
        span: {
            start: options.value.start,
            end: options.value.end,
        },
        message: `Unsupported property value type: ${options.value.type}`,
    });
};

type HandleKeyValuesOptions = {
    context: CompilerContext;
    program: Program;
    selectors: readonly string[];
    key: string;
    values: readonly Expression[];
    collectStyleNodePlans: CollectStyleNodePlans;
};

type HandleKeyValuesResult = {
    plans: StyleNodePlan[];
};

type HandleKeyValues = (
    options: HandleKeyValuesOptions,
) => HandleKeyValuesResult;

const handleKeyValues: HandleKeyValues = (options) => {
    const plans: StyleNodePlan[] = [];

    for (let i: number = 0; i < options.values.length; i++) {
        const value: Expression | undefined = options.values[i];

        if (!value) continue;

        const { plans: current } = handleKeyValue({
            ...options,
            value,
            handleKeyValues,
            collectStyleNodePlans: options.collectStyleNodePlans,
        });

        plans.push(...current);
    }

    return {
        plans,
    };
};

export type {
    CollectStyleNodePlans,
    HandleKeyValue,
    HandleKeyValueOptions,
    HandleKeyValueResult,
    HandleKeyValues,
    HandleKeyValuesOptions,
    HandleKeyValuesResult,
};
export { handleKeyValue, handleKeyValues };
