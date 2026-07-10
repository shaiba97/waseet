export interface SubscriptionPlan {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  currency: string;
  active: boolean;
  createdAt: string;
}

export type SubscriptionStatus = 'pending' | 'active' | 'expired' | 'cancelled' | 'cancellation-requested';

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  paymentReference?: string;
  paymentReceipt?: string;
  transactionId?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  refundAccountNumber?: string;
  refundAccountHolderName?: string;
  cancelledAt?: string;
  refundReceipt?: string;
  plan?: SubscriptionPlan;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  active: boolean;
  createdAt: string;
}
