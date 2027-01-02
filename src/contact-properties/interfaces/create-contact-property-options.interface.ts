import type { Response } from '../../interfaces';
import type { ContactProperty } from './contact-property';

// SDK options
type StringBaseContactPropertyOptions = {
  type: 'string';
  fallbackValue?: string | null;
};

type NumberBaseContactPropertyOptions = {
  type: 'number';
  fallbackValue?: number | null;
};

type BooleanBaseContactPropertyOptions = {
  type: 'boolean';
  fallbackValue?: boolean | null;
};

export type CreateContactPropertyOptions = {
  key: string;
} & (
  | StringBaseContactPropertyOptions
  | NumberBaseContactPropertyOptions
  | BooleanBaseContactPropertyOptions
);

// API options
export interface CreateContactPropertyApiOptions {
  key: string;
  type: 'string' | 'number' | 'boolean';
  fallback_value?: string | number | boolean | null;
}

export type CreateContactPropertyResponseSuccess = Pick<
  ContactProperty,
  'id'
> & {
  object: 'contact_property';
};

export type CreateContactPropertyResponse =
  Response<CreateContactPropertyResponseSuccess>;
