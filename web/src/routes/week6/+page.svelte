<script lang="ts">
  import ResourceList from '../../lib/week6/ResourceList.svelte';
  import { isResourceList } from '../../lib/week6/resource';
  import type { Resource } from '../../lib/week6/resource';

  type LoadState = 'idle' | 'loading' | 'ready' | 'empty' | 'error';
  type ErrorKind = 'http' | 'network' | 'invalid-data' | null;
  let state = $state<LoadState>('idle');
  let resources = $state<Resource[]>([]);
  let errorKind = $state<ErrorKind>(null);
  let errorMessage = $state('');

  async function loadResources() {
    state = 'loading';
    errorKind = null;
    errorMessage = '';
    let response: Response;
    try {
      response = await fetch('/week6/resources.json');
    } catch {
      errorKind = 'network';
      errorMessage = 'เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง';
      state = 'error';
      return;
    }
    if (!response.ok) {
      errorKind = 'http';
      errorMessage = 'HTTP ' + response.status + ': โหลดรายการไม่สำเร็จ';
      state = 'error';
      return;
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      errorKind = 'invalid-data';
      errorMessage = 'อ่าน JSON ไม่ได้';
      state = 'error';
      return;
    }
    if (!isResourceList(payload)) {
      errorKind = 'invalid-data';
      errorMessage = 'ข้อมูลไม่ตรงรูปแบบ';
      state = 'error';
      return;
    }
    resources = payload;
    state = resources.length === 0 ? 'empty' : 'ready';
  }
</script>

<main>
  <h1>รายการสินค้า</h1>
  <button onclick={loadResources} disabled={state === 'loading'}>โหลดรายการ</button>
  {#if state === 'idle'}
    <p>กดปุ่มเพื่อโหลดรายการ</p>
  {:else if state === 'loading'}
    <p role="status">กำลังโหลด...</p>
  {:else if state === 'error'}
    <p role="alert" data-error-kind={errorKind}>{errorMessage}</p>
    <button onclick={loadResources}>ลองอีกครั้ง</button>
  {:else}
    <ResourceList items={resources} emptyText="ไม่พบรายการ" />
  {/if}
</main>
