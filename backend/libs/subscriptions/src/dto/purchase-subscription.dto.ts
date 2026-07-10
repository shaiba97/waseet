import { IsString, IsOptional } from 'class-validator';

export class PurchaseSubscriptionDto {
  @IsString()
  planId: string;

  @IsOptional()
  @IsString()
  paymentReference?: string;

  @IsOptional()
  @IsString()
  paymentReceipt?: string;
}
