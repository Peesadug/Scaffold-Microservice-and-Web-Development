<script lang="ts">
  type CatalogItem = {
    id: string;
    name: string;
    unitPriceSatang: number;
  };

  let catalog = $state<CatalogItem[]>([]);
  let loading = $state(false);
  let error = $state("");

  async function loadCatalog() {
    loading = true;
    error = "";

    try {
      const response = await globalThis.fetch("/week5/catalog.json");

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid data format");
      }

      catalog = data as CatalogItem[];
    } catch (err) {
      error = err instanceof Error
        ? err.message
        : "เกิดข้อผิดพลาด";
      catalog = [];
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Week 5 - Fetch</title>
</svelte:head>

<h1>Week 5 - Fetch Mock Data</h1>

<button onclick={loadCatalog} disabled={loading}>
  {loading ? "กำลังโหลด..." : "โหลดข้อมูลจำลอง"}
</button>

<div id="catalog-result">
  {#if error}
    <p>{error}</p>
  {:else if catalog.length > 0}
    {#each catalog as item (item.id)}
      <p>
        {item.name} - {item.unitPriceSatang} สตางค์
      </p>
    {/each}
  {:else}
    <p>ยังไม่มีข้อมูล กรุณากดโหลดข้อมูล</p>
  {/if}
</div>
