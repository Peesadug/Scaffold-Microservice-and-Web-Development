<script lang="ts">
  type OrderResponse = {
    orderId: string;
    orderStatus: string;
    paymentStatus: string;
    item: {
      productId: string;
      productName: string;
      unitPriceSatang: number;
      quantity: number;
      lineTotalSatang: number;
    };
    totalSatang: number;
  };

  let productId = 'notebook';
  let quantity = '1';

  let pending = false;
  let message = '';
  let messageType: 'success' | 'error' | '' = '';
  let order: OrderResponse | null = null;

  function validateQuantity(value: string | number) {
  if (value === '' || value === undefined) {
    return 'กรุณากรอกจำนวนสินค้าก่อน';
  }

  const number = Number(value);

  if (!Number.isInteger(number)) {
    return 'จำนวนสินค้าต้องเป็นจำนวนเต็ม';
  }

  if (number < 1 || number > 99) {
    return 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99';
  }

  return '';
}

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();

    message = '';
    messageType = '';
    order = null;

    const validationError = validateQuantity(quantity);

    // ตรวจสอบจำนวนก่อนส่ง Request
    if (validationError) {
      message = validationError;
      messageType = 'error';
      return;
    }

    pending = true;
    message = 'กำลังส่งคำสั่งซื้อ...';

    try {
      const response = await fetch('/api/week8/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId,
          quantity: Number(quantity)
        })
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        let errorMessage = 'เกิดข้อผิดพลาดในการสั่งซื้อ';

        if (
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof data.error === 'object' &&
          data.error !== null &&
          'message' in data.error &&
          typeof data.error.message === 'string'
        ) {
          errorMessage = data.error.message;
        }

        throw new Error(errorMessage);
      }

      order = data as OrderResponse;
      message = 'สั่งซื้อสำเร็จ!';
      messageType = 'success';
    } catch (error) {
      if (error instanceof TypeError) {
        message = 'ไม่สามารถเชื่อมต่อ Server ได้ กรุณาลองใหม่อีกครั้ง';
      } else if (error instanceof Error) {
        message = error.message;
      } else {
        message = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';
      }

      messageType = 'error';
    } finally {
      pending = false;
    }
  }

  function formatPrice(satang: number) {
    return (satang / 100).toLocaleString('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
</script>

<svelte:head>
  <title>สั่งซื้อสินค้า | Week 8</title>
</svelte:head>

<main>
  <h1>สั่งซื้อสินค้า</h1>

  <form novalidate on:submit={submitOrder}>
    <div>
      <label for="product">เลือกสินค้า</label>
      <select id="product" bind:value={productId} disabled={pending}>
        <option value="notebook">สมุด - 129.00 บาท</option>
      </select>
    </div>

    <div>
      <label for="quantity">จำนวน</label>
      <input
        id="quantity"
        type="number"
        min="1"
        max="99"
        step="1"
        bind:value={quantity}
        disabled={pending}
      />
    </div>

    <button type="submit" disabled={pending}>
      {pending ? 'กำลังส่ง...' : 'ส่งคำสั่งซื้อ'}
    </button>
  </form>

  <p
    aria-live="polite"
    aria-atomic="true"
    class:success={messageType === 'success'}
    class:error={messageType === 'error'}
  >
    {message}
  </p>

  {#if order}
    <section aria-labelledby="order-heading">
      <h2 id="order-heading">รายละเอียดคำสั่งซื้อ</h2>

      <p>รหัสคำสั่งซื้อ: {order.orderId}</p>
      <p>สินค้า: {order.item.productName}</p>
      <p>ราคาต่อชิ้น: {formatPrice(order.item.unitPriceSatang)} บาท</p>
      <p>จำนวน: {order.item.quantity}</p>
      <p>ยอดรวม: {formatPrice(order.totalSatang)} บาท</p>
      <p>สถานะคำสั่งซื้อ: {order.orderStatus}</p>
      <p>สถานะการชำระเงิน: {order.paymentStatus}</p>
    </section>
  {/if}
</main>

<style>
  main {
    max-width: 520px;
    margin: 40px auto;
    padding: 24px;
  }

  form {
    display: grid;
    gap: 16px;
  }

  label {
    display: block;
    margin-bottom: 6px;
  }

  input,
  select,
  button {
    width: 100%;
    box-sizing: border-box;
    padding: 10px;
    font: inherit;
  }

  button {
    cursor: pointer;
  }

  button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  section {
    margin-top: 24px;
    padding: 16px;
    border: 1px solid #999;
    border-radius: 8px;
  }
</style>