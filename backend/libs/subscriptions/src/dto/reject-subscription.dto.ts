import { IsString, IsOptional } from 'class-validator';

export class RejectSubscriptionDto {
  @IsOptional()
  @IsString()
  reason?: string;
}
