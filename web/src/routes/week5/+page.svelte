
<script lang="ts">
  let loading = false;
  let errorMessage = '';
  let products: {
    id: string;
    name: string;
    unitPriceSatang: number;
  }[] = [];

  async function loadProducts() {
    loading = true;
    errorMessage = '';

    try {
      const response = await fetch('/week5/catalog.json');

      if (!response.ok) {
        throw new Error('ไม่สามารถโหลดข้อมูลได้');
      }

      const data = await response.json();

      products = data;
    } catch (error) {
      errorMessage =
        error instanceof Error
          ? error.message
          : 'เกิดข้อผิดพลาดในการโหลดข้อมูล';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>Week 5 - Fetch</title>
</svelte:head>

<main>
  <h1>Week 5: Fetch</h1>

  <button onclick={loadProducts} disabled={loading}>
    {loading ? 'กำลังโหลด...' : 'โหลดข้อมูลจำลอง'}
  </button>

  {#if errorMessage}
    <p role="alert">{errorMessage}</p>
  {/if}

  <section id="catalog-result" aria-live="polite">
    {#each products as product (product.id)}
      <article>
        <h2>{product.name}</h2>
        <p>{product.unitPriceSatang} สตางค์</p>
      </article>
    {/each}
  </section>
</main>
