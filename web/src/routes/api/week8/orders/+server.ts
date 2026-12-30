import { json } from '@sveltejs/kit';
import { findProduct } from '../../../../lib/week8/mockCatalog';

export const POST = async ({ request }: { request: Request }) => {
  let body: unknown;

  // อ่านข้อมูลที่ Browser ส่งมา
  try {
    body = await request.json();
  } catch {
    return json(
      {
        error: {
          code: 'INVALID_ORDER',
          message: 'รูปแบบข้อมูลไม่ถูกต้อง'
        }
      },
      { status: 422 }
    );
  }

  // ตรวจสอบข้อมูลที่ได้รับ
  if (
    typeof body !== 'object' ||
    body === null ||
    !('productId' in body) ||
    !('quantity' in body)
  ) {
    return json(
      {
        error: {
          code: 'INVALID_ORDER',
          message: 'กรุณาตรวจสอบข้อมูลสินค้าและจำนวน'
        }
      },
      { status: 422 }
    );
  }

  const { productId, quantity } = body;

  // ตรวจสอบรหัสสินค้า
  if (typeof productId !== 'string') {
    return json(
      {
        error: {
          code: 'INVALID_ORDER',
          message: 'ไม่พบข้อมูลสินค้า'
        }
      },
      { status: 422 }
    );
  }

  const product = findProduct(productId);

  if (!product) {
    return json(
      {
        error: {
          code: 'INVALID_ORDER',
          message: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้า'
        }
      },
      { status: 422 }
    );
  }

  // ตรวจสอบจำนวนสินค้า
  if (
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 99
  ) {
    return json(
      {
        error: {
          code: 'INVALID_ORDER',
          message: 'จำนวนสินค้าต้องเป็นจำนวนเต็มตั้งแต่ 1–99'
        }
      },
      { status: 422 }
    );
  }

  // คำนวณราคาจากข้อมูลฝั่ง Server
  const lineTotalSatang = product.priceSatang * quantity;

  return json(
    {
      orderId: 'week8-order-1',
      orderStatus: 'placed',
      paymentStatus: 'unpaid',
      item: {
        productId: product.id,
        productName: product.name,
        unitPriceSatang: product.priceSatang,
        quantity,
        lineTotalSatang
      },
      totalSatang: lineTotalSatang
    },
    { status: 201 }
  );
};
