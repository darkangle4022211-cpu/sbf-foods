import type { PaymentInitRequest, PaymentInitResult, PaymentProvider } from "./types";

export class CashOnDeliveryProvider implements PaymentProvider {
  readonly id = "cod";
  readonly labelEn = "Cash on Delivery / Cash on Pickup";
  readonly labelUr = "کیش آن ڈیلیوری / کاؤنٹر پر ادائیگی";
  readonly isAvailable = true;

  async initiatePayment(request: PaymentInitRequest): Promise<PaymentInitResult> {
    return {
      method: this.id,
      status: "pending",
      reference: `COD-${request.orderNumber}`,
    };
  }
}
