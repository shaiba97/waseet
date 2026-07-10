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
  createdAt: string;
  updatedAt?: string;
  plan?: SubscriptionPlan;
  user?: { id: string; email: string; fullName?: string };
}

export interface CreatePlanDto {
  name: string;
  durationDays: number;
  price: number;
  currency?: string;
  active?: boolean;
}

export interface UpdatePlanDto {
  name?: string;
  durationDays?: number;
  price?: number;
  currency?: string;
  active?: boolean;
}
