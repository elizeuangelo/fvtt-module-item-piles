<script>

	import VaultImage from "./VaultImage.svelte";
	import * as Helpers from "../../helpers/helpers.js";
	import { getContext, onMount } from "svelte";
	import { coordinate2size } from "../components/Grid/grid-utils.js";

	export let entry;

	const store = getContext("store");
	const gridDataStore = store.gridData;

	$: gridData = $gridDataStore;

	const item = entry.item;
	const doc = item.itemDocument;
	const name = item.name;
	const img = item.img;
	const flagData = item.itemFlagData;
	const quantity = item.quantity;
	const canStack = item.canStack;
	const style = item.style;
	export let transform = entry.transform;

	let element = false;
	let hovered = false;

	$: styling = Helpers.styleFromObject($style);
	$: showQuantity = canStack && $quantity > 1;
	$: width = coordinate2size($transform.w, gridData.gridSize, gridData.gap);
	$: height = coordinate2size($transform.h, gridData.gridSize, gridData.gap);
	$: {
		$doc;
		item.rendered(element);
	}

	onMount(() => {
		item.rendered(element);
	});

</script>

<div bind:this={element}
     class="grid-item"
     role="img" aria-label={showQuantity ? `${$name} × ${$quantity}` : $name}
     data-fast-tooltip={$name} data-fast-tooltip-activation-speed="0"
     data-fast-tooltip-deactivation-speed="0"
     on:mouseenter={() => { hovered = true; item.mouseEnter(element); }}
     on:mouseleave={() => { hovered = false; item.mouseLeave(element); }}
>
	<VaultImage flags={$flagData} img={$img} {width} {height} flipped={$transform.flipped} {hovered}/>
	{#if styling}
		<div class="grid-item-ghost" style={styling}></div>
	{/if}
	{#if showQuantity}
		<span class="grid-item-quantity">{$quantity}</span>
	{/if}
</div>

<style lang="scss">

  .grid-item {
    width: 100%;
    height: 100%;
    border-radius: 0.25rem;
    position: relative;

    display: flex;
    justify-content: center;
    align-items: center;
    overflow: hidden;
    border: 1px solid black;

    .grid-item-quantity {
      position: absolute;
      bottom: 0;
      right: 3px;
      text-align: right;
      color: white;
      text-shadow: -1px 0 black, 0 1px black, 1px 0 black, 0 -1px black;
      pointer-events: none;
    }

    .grid-item-ghost {
      position: absolute;
      width: 100%;
      height: 100%;
    }
  }

</style>
