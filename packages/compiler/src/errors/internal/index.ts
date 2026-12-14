import type { Format, Partial } from "ts-vista";

import type { CompilerContext } from "#/contexts/compiler";
import type { Position } from "#/errors/common/position";

import { getPosition } from "#/errors/common/position";

type Span = Readonly<{
    start: number;
    end: number;
}>;

type CompleteInternalCompileErrorOptions = {
    context: CompilerContext;
    span: Span;
    message: string;
};

type InternalCompileErrorOptions = Format<
    Partial<CompleteInternalCompileErrorOptions, "span" | "message">
>;

class InternalCompileError extends Error {
    public override name: string = "InternalCompileError";

    public constructor(options: InternalCompileErrorOptions) {
        const message: string = options.message ?? "Something went wrong";

        let result: string;

        if (!options.span) {
            result = message;
        } else {
            const file: string = options.context.file;

            const position: Position = getPosition(
                options.context.code,
                options.span.start,
            );

            const source: string = `${file}:${position.line}:${position.column}`;

            result = "";

            result += `${message}\n\n`;

            result += ` --> ${source}\n`;
        }

        super(result);
    }
}

export type {
    CompleteInternalCompileErrorOptions,
    InternalCompileErrorOptions,
    Span,
};
export { InternalCompileError };
