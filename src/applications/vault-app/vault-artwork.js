import { DEFAULT_IMAGE_TRANSFORM } from "../../constants/vault.js";

// Resolve the source and its framing together so a rotated base image never
// prevents automatic rotation of a normal hover image (or vice versa).
export function getVaultArtwork(flags, flipped, hovered) {
	const hover = hovered && (flags.vaultImageHover || (flipped && flags.vaultImageHoverFlipped));
	const normalKey = hover ? "vaultImageHover" : "vaultImage";
	const rotatedKey = normalKey + "Flipped";
	const custom = flipped && !!flags[rotatedKey];
	const sourceKey = custom ? rotatedKey : normalKey;
	const key = sourceKey + "Transform";
	const inherited = custom ? flags.vaultImageFlippedTransform : flags.vaultImageTransform;
	return {
		src: flags[sourceKey],
		turn: flipped && !custom,
		key,
		settings: flags[key] ?? inherited ?? DEFAULT_IMAGE_TRANSFORM
	};
}
