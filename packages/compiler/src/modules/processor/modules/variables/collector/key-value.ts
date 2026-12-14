import type { Expression, Program } from "oxc-parser";

import type { VariableKeyValue } from "##/processor/variables/@types";
import type { CompilerContext } from "#/contexts/compiler";
import type { VarDeclInfo } from "#/modules/processor/functions/get-info";

import { handleIdentValue } from "##/processor/variables/collector/value/ident";
import { handleLiteralValue } from "##/processor/variables/collector/value/lit";
import { handleObjectValue } from "##/processor/variables/collector/value/object";
import { CompileError } from "#/errors/compile";

type HandleKeyValueOptions = {
    context: CompilerContext;
    info: VarDeclInfo;
    program: Program;
    selector: string;
    key: string;
    value: Expression;
};

type HandleKeyValueResult = {
    keyValues: VariableKeyValue[];
};

type HandleKeyValue = (options: HandleKeyValueOptions) => HandleKeyValueResult;

const handleKeyValue: HandleKeyValue = (options) => {
    const value: Expression = options.value;

    // blue: "xxx"
    if (value.type === "Literal") {
        return handleLiteralValue({
            ...options,
            lit: value,
        });
    }
    // blue: x,
    if (value.type === "Identifier") {
        return handleIdentValue({
            ...options,
            ident: value,
            handleKeyValue,
        });
    }
    // blue: { default: "xxx" },
    if (value.type === "ObjectExpression") {
        return handleObjectValue({
            ...options,
            object: value,
            handleKeyValue,
        });
    }
    // blue: "xxx" as const
    if (value.type === "TSAsExpression") {
        return handleKeyValue({
            ...options,
            value: value.expression,
        });
    }

    throw new CompileError({
        context: options.context,
        span: {
            start: value.start,
            end: value.end,
        },
        message: `Unsupported value type: ${value.type}`,
    });
};

export type { HandleKeyValue, HandleKeyValueOptions, HandleKeyValueResult };
export { handleKeyValue };
