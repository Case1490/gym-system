import { attendanceSchema } from '@gymcore/contracts';
import { createZodDto } from 'nestjs-zod';

export class AttendanceResponseDto extends createZodDto(attendanceSchema) {}
