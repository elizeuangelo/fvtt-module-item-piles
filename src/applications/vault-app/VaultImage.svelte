<script>
	import { getVaultArtwork } from "./vault-artwork.js";

	export let flags;
	export let img;
	export let width;
	export let height;
	export let flipped;
	export let hovered = false;

	let aspect = 1;
	let readyHover;
	$: hoverSrc = (flipped && flags.vaultImageHoverFlipped) || flags.vaultImageHover;
	$: artwork = getVaultArtwork(flags, flipped, hovered && hoverSrc && readyHover === hoverSrc);
	$: src = artwork.src || img;
	$: ({ settings, turn } = artwork);
	$: frameWidth = turn ? height : width;
	$: frameHeight = turn ? width : height;
	$: fitHeight = aspect >= frameWidth / frameHeight;
</script>

{#if src}
	<span class="grid-item-image-container"
	     style:width="{frameWidth}px" style:height="{frameHeight}px"
	     style:transform={turn ? "rotate(90deg)" : null}
	     style:clip-path="inset({settings.top}% {settings.right}% {settings.bottom}% {settings.left}%)">
		<span class="image-layer"
		     style:transform="translate({settings.x}%, {settings.y}%) rotate({settings.rotation}deg) scale({settings.zoom / 100})">
			<!-- Size to cover, keeping the full source available when rotating or panning. -->
			<img class="grid-item-image" {src} alt="" draggable="false"
			     style:width={fitHeight ? "auto" : "100%"} style:height={fitHeight ? "100%" : "auto"}
			     on:load={({ currentTarget }) => aspect = currentTarget.naturalWidth / currentTarget.naturalHeight}/>
		</span>
	</span>
{/if}
{#if hoverSrc}
	<!-- Keep the regular image visible until the alternate file is available. -->
	<img hidden src={hoverSrc} alt="" on:load={() => readyHover = hoverSrc}/>
{/if}

<style>
	.grid-item-image-container {
		flex: none;
		overflow: hidden;
		pointer-events: none;
	}

	.image-layer {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}

	.grid-item-image {
		flex: none;
		max-width: none;
		max-height: none;
		border: 0;
	}
</style>
