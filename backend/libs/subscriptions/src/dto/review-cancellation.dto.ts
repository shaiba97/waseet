import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ReviewCancellationDto {
  @IsBoolean()
  approve: boolean;

  @IsOptional()
  @IsString()
  refundReceipt?: string;
}
