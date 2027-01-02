import type { Response } from '../../interfaces';
import type { ContactProperty } from './contact-property';

// SDK options
export type UpdateContactPropertyOptions = {
  id: string;
  fallbackValue?: string | number | boolean | null;
};

// API options
export interface UpdateContactPropertyApiOptions {
  fallback_value?: string | number | boolean | null;
}

export type UpdateContactPropertyResponseSuccess = Pick<
  ContactProperty,
  'id'
> & {
  object: 'contact_property';
};

export type UpdateContactPropertyResponse =
  Response<UpdateContactPropertyResponseSuccess>;
