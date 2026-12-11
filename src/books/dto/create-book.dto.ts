import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  public title!: string;

  @IsString()
  @MinLength(1)
  public author!: string;

  @IsString()
  @MinLength(1)
  public genre!: string;

  @IsNumber({
    maxDecimalPlaces: 2,
  })
  @Min(0)
  @Type(() => Number)
  public price!: number;

  @IsOptional()
  @IsUrl()
  public imageUrl?: string;
}
