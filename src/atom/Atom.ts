export interface IAtom {
	/**
	 * Checks whether this atom is the same as the provided atom.
	 * @param atom Another atom.
	 * @returns True if the two atoms are equivalent.
	 */
	equals(atom: IAtom): boolean;

	/**
	 * Checks whether this atom would be willing to accept a value from the provided atom.
	 * @param atom Another atom.
	 * @returns True if all possible values for the provided atom are also encompassed by this atom.
	 */
	accepts(atom: IAtom): boolean;

	/**
	 * Checks whether this atom has any atom in common with the provided atom. Used to determine if a value of the provided atom can potentially be assigned to a variable of this atom at runtime.
	 * @param atom Another atom.
	 * @returns True if this atom and the provided atom have at least one value in common.
	 */
	intersects(atom: IAtom): boolean;

	/**
	 * Used when determining the order in which to stringify union types.
	 */
	weight(): number;

	/**
	 * Constructs a user-readable string representing the type.
	 */
	toString(): string;
}
