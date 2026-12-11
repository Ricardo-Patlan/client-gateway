import { IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common';

export class BookPaginationDto extends PaginationDto {
  @IsOptional()
  @IsString()
  genre?: string;
}
