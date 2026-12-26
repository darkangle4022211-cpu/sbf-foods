export interface PaymentInitRequest {
  orderNumber: string;
  amountPkr: number;
  customerName: string;
  customerPhone: string;
  branchId: string;
}

export interface PaymentInitResult {
  method: string;
  status: "pending" | "paid" | "requires_action";
  redirectUrl?: string;
  reference?: string;
}

/**
 * PaymentProvider abstraction so JazzCash, Easypaisa, or card gateways
 * can be added cleanly alongside Cash on Delivery without rewriting checkout.
 */
export interface PaymentProvider {
  readonly id: string;
  readonly labelEn: string;
  readonly labelUr: string;
  readonly isAvailable: boolean;
  initiatePayment(request: PaymentInitRequest): Promise<PaymentInitResult>;
}
