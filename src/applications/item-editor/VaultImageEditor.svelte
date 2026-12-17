<script>
	import { localize } from "#runtime/util/i18n";
	import { DEFAULT_IMAGE_TRANSFORM, VAULT_GRID } from "../../constants/vault.js";
	import { coordinate2size } from "../components/Grid/grid-utils.js";
	import VaultImage from "../vault-app/VaultImage.svelte";
	import { getVaultArtwork } from "../vault-app/vault-artwork.js";

	export let flags;
	export let img;

	const label = name => localize("ITEM-PILES.Applications.ItemEditor.VaultTab." + name);
	const pixels = cells => coordinate2size(cells, VAULT_GRID.gridSize, VAULT_GRID.gap);
	const sliders = [
		{ key: "rotation", name: "Rotation", min: -180, max: 180, unit: "°" },
		{ key: "zoom", name: "Zoom", min: 5, max: 400, unit: "%" }
	];
	const fields = [
		{ key: "x", name: "Horizontal", min: -200, max: 200 },
		{ key: "y", name: "Vertical", min: -200, max: 200 },
		...["Left", "Top", "Right", "Bottom"].map(name => ({ key: name.toLowerCase(), name, min: 0, max: 99 }))
	];
	const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
	let selected = false;
	let drag;
	let hovered = null;
	let showHover = false;

	$: cols = Math.max(1, flags.width || 1);
	$: rows = Math.max(1, flags.height || 1);
	$: scale = Math.min(2.5, 136 / pixels(Math.max(cols, rows)));
	$: canRotate = cols !== rows;
	$: if (!canRotate) selected = false;
	$: hasHover = !!(flags.vaultImageHover || (canRotate && flags.vaultImageHoverFlipped));
	$: if (!hasHover) showHover = false;
	$: rotatedOnly = showHover && !flags.vaultImageHover;
	$: orientations = !canRotate ? [false] : rotatedOnly ? [true] : [false, true];
	$: separate = canRotate && !!(showHover ? flags.vaultImageHoverFlipped : flags.vaultImageFlipped);
	$: ({ key, settings } = getVaultArtwork(flags, rotatedOnly || selected, showHover));

	function adjust(field, input, commit = false) {
		const limit = opposite[field.key] ? 99 - settings[opposite[field.key]] : field.max;
		const entered = input.valueAsNumber;
		const value = Number.isFinite(entered)
			? Math.max(field.min, Math.min(limit, Math.round(entered)))
			: settings[field.key];
		// Let the GM type intermediate values (e.g. the first 1 of 100% zoom).
		if (!commit && value !== entered) return;
		if (commit) input.value = value;
		if (value !== settings[field.key]) flags[key] = { ...settings, [field.key]: value };
	}

	function turn(degrees) {
		flags[key] = { ...settings, rotation: (settings.rotation + degrees + 540) % 360 - 180 };
	}

	function startDrag(event, flipped) {
		if (event.button !== 0 || !event.isPrimary) return;
		selected = flipped;
		event.currentTarget.setPointerCapture(event.pointerId);
		const rect = event.currentTarget.querySelector(".frame").getBoundingClientRect();
		const artwork = getVaultArtwork(flags, flipped, showHover);
		drag = {
			id: event.pointerId, artwork,
			cx: event.clientX, cy: event.clientY, width: rect.width, height: rect.height,
		};
	}

	function pan(event) {
		if (drag?.id !== event.pointerId) return;
		const dx = (event.clientX - drag.cx) * 100 / drag.width;
		const dy = (event.clientY - drag.cy) * 100 / drag.height;
		// Map pointer movement back to normal coordinates for the automatic 90° preview.
		const clamp = value => Math.max(-200, Math.min(200, Math.round(value)));
		const { key, settings, turn } = drag.artwork;
		flags[key] = {
			...settings,
			x: clamp(settings.x + (turn ? dy : dx)),
			y: clamp(settings.y + (turn ? -dx : dy))
		};
	}
</script>

<div class="framing">
	{#if hasHover}
		<div class="hover-options">
			<label><input type="checkbox" bind:checked={showHover}/> {label("ShowHover")}</label>
			<p>{label(showHover ? "EditHoverHint" : "HoverHint")}</p>
		</div>
	{/if}
	<div class="previews">
		{#each orientations as flipped (flipped)}
			{@const w = flipped ? rows : cols}
			{@const h = flipped ? cols : rows}
			{@const width = pixels(w) * scale}
			{@const height = pixels(h) * scale}
			<button type="button" class="preview" aria-pressed={separate ? rotatedOnly || selected === flipped : undefined}
			        on:mouseenter={() => hovered = flipped} on:mouseleave={() => hovered = null}
			        on:click={() => selected = flipped}
			        on:pointerdown={event => startDrag(event, flipped)}
			        on:pointermove={pan} on:lostpointercapture={() => drag = null}>
				<span class="caption">{label(flipped ? "Rotated" : "Normal")} <span>{w} × {h}</span></span>
				<span class="stage">
					<span class="frame" style:width="{width}px" style:height="{height}px"
					      style:--pitch="{(VAULT_GRID.gridSize + VAULT_GRID.gap) * scale}px"
					      style:--gap="{VAULT_GRID.gap * scale / 2}px">
						<VaultImage {flags} {img} {width} {height} {flipped}
						            hovered={showHover || (!drag && hovered === flipped)}/>
					</span>
				</span>
			</button>
		{/each}
	</div>
	<p>
		{#if !canRotate}
			{label("SquareHint")}
		{:else if !rotatedOnly}
			{label(separate ? "CustomFrameHint" : "FrameHint")}
		{/if}
	</p>
	<div class="controls">
		{#each sliders as field (field.key)}
			<span>{label(field.name)}</span>
			<input type="range" aria-label={label(field.name)} min={field.min} max={field.max}
			       value={settings[field.key]} on:input={event => adjust(field, event.currentTarget)}/>
			<label>
				<input type="number" aria-label={label(field.name)} min={field.min} max={field.max}
				       value={settings[field.key]} on:input={event => adjust(field, event.currentTarget)}
				       on:change={event => adjust(field, event.currentTarget, true)}/>
				{field.unit}
			</label>
			{#if field.key === "rotation"}
				<div class="turn">
					<button type="button" on:click={() => turn(-45)}>−45°</button>
					<button type="button" on:click={() => turn(45)}>+45°</button>
				</div>
			{:else}
				<button type="button" on:click={() => flags[key] = showHover ? null : { ...DEFAULT_IMAGE_TRANSFORM }}>
					<i class="fas fa-undo"></i>{label("Reset")}
				</button>
			{/if}
		{/each}
	</div>
	<details>
		<summary>{label("Crop")}</summary>
		<div class="crop">
			{#each fields as field (field.key)}
				<label>{label(field.name)}
					<input type="number" min={field.min} max={field.max} value={settings[field.key]}
					       on:input={event => adjust(field, event.currentTarget)}
					       on:change={event => adjust(field, event.currentTarget, true)}/>
				</label>
			{/each}
		</div>
	</details>
</div>

<style>
	.framing {
		border-block: 1px solid var(--item-piles-border-light-primary);
		padding: 8px 0;
		margin: 4px 0 8px;
	}

	.previews, .turn, .crop {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 6px;
	}

	.hover-options, .hover-options label {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.hover-options { margin-bottom: 6px; gap: 14px; }
	.hover-options label { flex: none; cursor: pointer; }
	.hover-options p { flex: 1; margin: 0; }
	button.preview:only-child { grid-column: 1 / -1; }

	button.preview {
		display: grid;
		grid-template-rows: auto 150px;
		cursor: grab;
		touch-action: none;
		user-select: none;
		padding: 0;
		margin: 0;
		background: #262423;
		color: #f5efe1;
		border: 1px solid #514a40;
		border-radius: 4px;
		overflow: hidden;
	}

	button.preview:active { cursor: grabbing; }
	button.preview[aria-pressed="true"] { outline: 2px solid #a55325; }
	button.preview[aria-pressed="true"] .caption { background: #75401f; }

	.caption {
		display: flex;
		justify-content: space-between;
		padding: 0 9px;
		background: #433e39;
		line-height: 24px;
	}

	.caption span { color: #f5deaf; }
	.stage, .frame {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.frame {
		position: relative;
		overflow: hidden;
		border-radius: 3px;
		outline: 1px solid #c1a574;
		background: #514d48;
	}

	.frame::after {
		content: "";
		position: absolute;
		inset: 0;
		background:
			linear-gradient(to right, #fff4 1px, transparent 1px),
			linear-gradient(to bottom, #fff4 1px, transparent 1px);
		background-size: var(--pitch) var(--pitch);
		background-position: calc(-1 * var(--gap)) calc(-1 * var(--gap));
	}

	.framing p { margin: 6px 0; padding: 0; }
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) 74px 98px;
		gap: 4px 8px;
		align-items: center;
	}

	.controls label {
		display: grid;
		grid-template-columns: 54px auto;
		align-items: center;
		gap: 3px;
	}

	.controls button { line-height: 23px; padding: 0; margin: 0; }
	.framing input[type="number"] { text-align: right; height: 24px; }
	summary { cursor: pointer; margin-top: 6px; }
	.crop {
		grid-template-columns: repeat(6, minmax(0, 1fr));
		margin-top: 5px;
		font-size: var(--font-size-12);
		text-align: center;
	}
</style>
