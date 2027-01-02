// API types
type StringBaseApiContactProperty = {
  type: 'string';
  fallback_value: string | null;
};

type NumberBaseApiContactProperty = {
  type: 'number';
  fallback_value: number | null;
};

type BooleanBaseApiContactProperty = {
  type: 'boolean';
  fallback_value: boolean | null;
};

export type ApiContactProperty = {
  id: string;
  created_at: string;
  key: string;
} & (
  | StringBaseApiContactProperty
  | NumberBaseApiContactProperty
  | BooleanBaseApiContactProperty
);

// SDK types
type StringBaseContactProperty = {
  type: 'string';
  fallbackValue: string | null;
};

type NumberBaseContactProperty = {
  type: 'number';
  fallbackValue: number | null;
};

type BooleanBaseContactProperty = {
  type: 'boolean';
  fallbackValue: boolean | null;
};

export type ContactProperty = {
  id: string;
  createdAt: string;
  key: string;
} & (
  | StringBaseContactProperty
  | NumberBaseContactProperty
  | BooleanBaseContactProperty
);
