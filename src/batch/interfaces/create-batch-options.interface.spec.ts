import type {
  CreateBatchRequestOptions,
  CreateBatchSuccessResponse,
} from './create-batch-options.interface';

type BatchError = { index: number; message: string };

describe('CreateBatchSuccessResponse', () => {
  it('accepts a data-only response with explicit strict mode', () => {
    const response: CreateBatchSuccessResponse<{ batchValidation: 'strict' }> =
      {
        data: [{ id: 'email-id' }],
      };

    expect(response.data).toHaveLength(1);
  });

  it('accepts a data-only response with the default options', () => {
    const response: CreateBatchSuccessResponse = {
      data: [{ id: 'email-id' }],
    };
    const withRequestOptions: CreateBatchSuccessResponse<CreateBatchRequestOptions> =
      {
        data: [{ id: 'email-id' }],
      };

    expect(response.data).toHaveLength(1);
    expect(withRequestOptions.data).toHaveLength(1);
  });

  it('keeps errors readable in explicit strict mode, typed as undefined', () => {
    const read = (
      response: CreateBatchSuccessResponse<{ batchValidation: 'strict' }>,
    ) => {
      const { errors } = response;

      expectTypeOf(response.errors).toEqualTypeOf<undefined>();
      expectTypeOf(errors).toEqualTypeOf<undefined>();
    };

    expect(read).toBeTypeOf('function');
  });

  it('rejects a list of errors in explicit strict mode', () => {
    const response: CreateBatchSuccessResponse<{ batchValidation: 'strict' }> =
      {
        data: [{ id: 'email-id' }],
        // @ts-expect-error
        errors: [{ index: 0, message: 'Invalid `to` field.' }],
      };

    expect(response.data).toHaveLength(1);
  });

  it('accepts a response with errors in permissive mode', () => {
    const response: CreateBatchSuccessResponse<{
      batchValidation: 'permissive';
    }> = {
      data: [{ id: 'email-id' }],
      errors: [{ index: 1, message: 'Invalid `to` field.' }],
    };

    expect(response.errors).toHaveLength(1);
  });

  it('keeps errors required and typed in permissive mode', () => {
    const read = (
      response: CreateBatchSuccessResponse<{ batchValidation: 'permissive' }>,
    ) => {
      const { errors } = response;

      expectTypeOf(response.errors).toEqualTypeOf<BatchError[]>();
      expectTypeOf(errors).toEqualTypeOf<BatchError[]>();
    };

    expect(read).toBeTypeOf('function');
  });

  it('rejects a response without errors in permissive mode', () => {
    // @ts-expect-error
    const response: CreateBatchSuccessResponse<{
      batchValidation: 'permissive';
    }> = {
      data: [{ id: 'email-id' }],
    };

    expect(response.data).toHaveLength(1);
  });
});
