<script lang="ts">
  /* global Response, fetch */

  import ResourceList from '../../lib/week6/ResourceList.svelte';
  import { isResourceList } from '../../lib/week6/resource';
  import type { Resource } from '../../lib/week6/resource';

  type LoadState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';
  type ErrorKind = 'http' | 'network' | 'invalid-data' | null;

  let LoadState: LoadState = $state('idle');
  let resources: Resource[] = $state([]);
  let errorKind: ErrorKind = $state(null);
  let errorMessage = $state('');

  async function loadResources() {
    LoadState = 'loading';
    errorKind = null;
    errorMessage = '';
    let response: Response;
    try {
      response = await fetch('/week6/resources.json');
    } catch {
      errorKind = 'network';
      errorMessage = 'เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง';
      LoadState = 'error';
      return;
    }
    if (!response.ok) {
      errorKind = 'http';
      errorMessage = 'HTTP ' + response.status + ': โหลดรายการไม่สำเร็จ';
      LoadState = 'error';
      return;
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      errorKind = 'invalid-data';
      errorMessage = 'อ่าน JSON ไม่ได้';
      LoadState = 'error';
      return;
    }
    if (!isResourceList(payload)) {
      errorKind = 'invalid-data';
      errorMessage = 'ข้อมูลไม่ตรงรูปแบบ';
      LoadState = 'error';
      return;
    }
    resources = payload;
    LoadState = resources.length === 0 ? 'empty' : 'ready';
  }
</script>

<main>
  <h1>รายการสินค้า</h1>
  <button onclick={loadResources} disabled={LoadState === 'loading'}>โหลดรายการ</button>
  {#if LoadState === 'idle'}
    <p>กดปุ่มเพื่อโหลดรายการ</p>
  {:else if LoadState === 'loading'}
    <p role="status">กำลังโหลด...</p>
  {:else if LoadState === 'error'}
    <p role="alert" data-error-kind={errorKind}>{errorMessage}</p>
    <button onclick={loadResources}>ลองอีกครั้ง</button>
  {:else}
    <ResourceList items={resources} emptyText="ไม่พบรายการ" />
  {/if}
</main>
