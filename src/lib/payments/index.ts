import { CashOnDeliveryProvider } from "./cod";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = {
  cod: new CashOnDeliveryProvider(),
};

export function getPaymentProvider(method: string): PaymentProvider {
  const provider = providers[method];
  if (!provider || !provider.isAvailable) {
    throw new Error(`Unsupported or unavailable payment method: ${method}`);
  }
  return provider;
}

export function listAvailablePaymentProviders(): PaymentProvider[] {
  return Object.values(providers).filter((p) => p.isAvailable);
}
