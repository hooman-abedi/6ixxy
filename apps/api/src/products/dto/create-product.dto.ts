import {
    IsBoolean,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Min,
  } from 'class-validator';
  
  export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    name: string;
  
    @IsOptional()
    @IsString()
    description?: string;
  
    @IsNumber()
    @Min(0)
    price: number;
  
    @IsOptional()
    @IsInt()
    @Min(0)
    stock?: number;
  
    @IsOptional()
    @IsString()
    categoryId?: string;
  
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
  }