import { IsNumber, Min } from 'class-validator';

export class CreateRateDto {
  @IsNumber()
  @Min(0.001)
  usdToSdg: number;
}
