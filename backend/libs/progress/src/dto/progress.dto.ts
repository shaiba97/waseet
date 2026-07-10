import { IsBoolean, IsOptional, IsNumber } from 'class-validator';

export class UpdateProgressDto {
  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @IsOptional()
  @IsNumber()
  progressPercentage?: number;

  @IsOptional()
  @IsNumber()
  timeSpentSeconds?: number;
}
