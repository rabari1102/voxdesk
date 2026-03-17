import { IsPhoneNumber, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InitiateCallDto {
  @ApiProperty({ example: '+919876543210' })
  @IsPhoneNumber()
  to: string;

  @ApiProperty({ example: 'Hello, this is a call from VoxDesk support.' })
  @IsString()
  @IsOptional()
  message?: string;
}
