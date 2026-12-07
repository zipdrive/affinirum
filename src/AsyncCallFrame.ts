import { Type } from "./Type.js";
import type { AsyncValue, Value } from "./Value.js";
import type { Variable } from "./Variable.js";

export class AsyncCallFrame {

	protected readonly _stop?: { deadline?: Date };
	protected readonly _superframe?: AsyncCallFrame;
	protected readonly _values: Map<Variable, AsyncValue>;
	protected readonly _types: WeakMap<object, Type[]>;

	constructor(
		superframe?: AsyncCallFrame | Date,
		variables: Iterable<Variable> = [],
	) {
		if (superframe instanceof AsyncCallFrame) {
			this._superframe = superframe;
			this._stop = superframe._stop;
		}
		else if (superframe instanceof Date) {
			this._stop = { deadline: superframe };
		}
		this._values = new Map();
		for (const variable of variables) {
			this._values.set(variable, undefined);
		}
		this._types = this._superframe?._types ?? new WeakMap();
	}

	timer(): void {
		const deadline = this._stop?.deadline;
		if (deadline && new Date() > deadline) {
			throw new Error("execution timeout");
		}
	}

	clearTimer(): void {
		if (this._stop) {
			this._stop.deadline = undefined;
		}
	}

	subframe(variables: Iterable<Variable>): AsyncCallFrame {
		return new AsyncCallFrame(this, variables);
	}

	add(variable: Variable, value: AsyncValue = undefined): AsyncValue {
		this._values.set(variable, value);
		this.define(value, variable.type);
		return value;
	}

	set(variable: Variable, value: AsyncValue): AsyncValue {
		if (this._values.has(variable)) {
			return this.add(variable, value);
		}
		if (this._superframe instanceof AsyncCallFrame) {
			return this._superframe.set(variable, value);
		}
		throw new Error("variable is not declared in call frame");
	}

	async get(variable: Variable): Promise<Value> {
		if (this._values.has(variable)) {
			let value: AsyncValue = this._values.get(variable);
			return value instanceof Promise ? (await value) : value;
		}
		if (this._superframe instanceof AsyncCallFrame) {
			return this._superframe.get(variable);
		}
		throw new Error("variable is not declared in call frame");
	}

	async define(value: AsyncValue, type: Type): Promise<Value> {
		if (type.isAny) {
			return value;
		}
		if (value instanceof Promise) {
			// Wait for the promise to resolve before defining with the result
			return this.define(await value, type);
		}
		if (typeof value !== "object" || Type.isPrimitive(value) || Type.isFunction(value)) {
			return value;
		}
		const types = this._types.get(value);
		if (!types) {
			this._types.set(value, [type]);
		}
		else if (!types.some((i) => i.equals(type))) {
			types.push(type);
		}
		return value;
	}

	definitions(value: object): readonly Type[] {
		return this._types.get(value) ?? [];
	}

}
