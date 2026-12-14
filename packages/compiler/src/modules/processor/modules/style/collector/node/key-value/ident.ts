import type { Expression, IdentifierReference, Program } from "oxc-parser";

import type { StyleNodePlan } from "##/processor/style/@types";
import type {
    CollectStyleNodePlans,
    HandleKeyValue,
    HandleKeyValues,
} from "##/processor/style/collector/node/key-value";
import type { CompilerContext } from "#/contexts/compiler";

import { findInlineExpression } from "#/ast/expr";
import { CompileError } from "#/errors/compile";

type HandleIdentValueOptions = {
    context: CompilerContext;
    program: Program;
    selectors: readonly string[];
    key: string;
    ident: IdentifierReference;
    handleKeyValue: HandleKeyValue;
    handleKeyValues: HandleKeyValues;
    collectStyleNodePlans: CollectStyleNodePlans;
};

type HandleIdentValueResult = {
    plans: StyleNodePlan[];
};

const handleIdentValue = (
    options: HandleIdentValueOptions,
): HandleIdentValueResult => {
    const name: string = options.ident.name;

    const expr: Expression | undefined = findInlineExpression({
        context: options.context,
        program: options.program,
        name,
    });

    if (!expr) {
        throw new CompileError({
            context: options.context,
            span: {
                start: options.ident.start,
                end: options.ident.end,
            },
            message: `Inline expression not found: ${name}`,
        });
    }

    if (expr.type === "Literal") {
        if (expr.value === null) {
            throw new CompileError({
                context: options.context,
                span: {
                    start: options.ident.start,
                    end: options.ident.end,
                },
                message: `Unsupported expression type: ${expr.type}`,
            });
        }

        const value: string = expr.value.toString();

        return {
            plans: [
                {
                    selectors: [...options.selectors],
                    key: options.key,
                    values: [value],
                },
            ],
        };
    }
    return options.handleKeyValue({
        context: options.context,
        program: options.program,
        selectors: options.selectors,
        key: options.key,
        value: expr,
        handleKeyValues: options.handleKeyValues,
        collectStyleNodePlans: options.collectStyleNodePlans,
    });
};

export type { HandleIdentValueOptions, HandleIdentValueResult };
export { handleIdentValue };
