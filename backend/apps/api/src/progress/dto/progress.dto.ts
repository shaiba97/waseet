import { IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProgressDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  completed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  progress_percentage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  time_spent_seconds?: number;
}
