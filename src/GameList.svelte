<script>
  import Select from 'svelte-select'
  let {
    selectedGame = $bindable(),
    games,
    customGame = $bindable()
  } = $props();

</script>

<main>
  <div class="select is-danger">
    <Select 
      items={games} 
      value={selectedGame}
      valueMode="id"
      itemId="name"
      label="name"
      clearable={false}
      containerStyles="width: 20rem;"
      onselect={(selection) => selectedGame = selection.name}
    />
<!-- When "custom" is selected from the games list, this additional input field appears-->
    {#if selectedGame === 'Custom'}
      <input 
        class="input is-danger customName"
        type="text" 
        bind:value={customGame} 
        placeholder="Game's name"
      >
    {/if}
  </div>
</main>


<style>

.customName {
  margin: 1rem auto;
}

.select {
  --itemIsActiveBG: #e60012;
  --itemHoverBG: #ff9fa7;
  --borderFocusColor: #e60012;
  --border: 1px solid #e60012;
}

</style>