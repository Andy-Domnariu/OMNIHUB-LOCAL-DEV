import { BadRequestException } from '@nestjs/common';

export class SihotFieldValidator {
  static validateField<T>(
    field: T,
    fieldName: string,
    options?: { allowEmpty?: boolean },
  ): T {
    const isEmpty =
      field === undefined ||
      field === null ||
      (typeof field === 'string' && field.trim() === '');

    if (isEmpty && !options?.allowEmpty) {
      throw new BadRequestException(`Missing field: ${fieldName}`);
    }

    return field;
  }

  static normalizeField(value: any): string | null {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
