import { IsString, MinLength, MaxLength } from 'class-validator';

export class CancelSubscriptionDto {
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  reason: string;

  @IsString()
  refundAccountNumber: string;

  @IsString()
  refundAccountHolderName: string;
}
