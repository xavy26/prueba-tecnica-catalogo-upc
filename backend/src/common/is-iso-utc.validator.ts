import {
  Validate,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { parseIsoUtc } from './iso-utc';

@ValidatorConstraint({ name: 'isIsoUtc', async: false })
class IsIsoUtcConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && parseIsoUtc(value) !== null;
  }

  defaultMessage(args: ValidationArguments): string {
    return `${args.property} debe tener formato ISO 8601 UTC (YYYY-MM-DDTHH:mm:ssZ) y ser una fecha válida`;
  }
}

export const IsIsoUtc = (options?: ValidationOptions) =>
  Validate(IsIsoUtcConstraint, options);
