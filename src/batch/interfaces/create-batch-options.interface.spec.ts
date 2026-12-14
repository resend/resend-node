import type { CreateBatchSuccessResponse } from './create-batch-options.interface';

describe('CreateBatchSuccessResponse', () => {
  it('accepts a data-only response in strict mode and with the default options', () => {
    const strict: CreateBatchSuccessResponse<{ batchValidation: 'strict' }> = {
      data: [{ id: 'email-id' }],
    };
    const byDefault: CreateBatchSuccessResponse = {
      data: [{ id: 'email-id' }],
    };

    const { errors } = strict;

    expect(strict.data).toEqual(byDefault.data);
    expect(errors).toBeUndefined();
  });

  it('still requires errors in permissive mode', () => {
    // @ts-expect-error
    const permissive: CreateBatchSuccessResponse<{
      batchValidation: 'permissive';
    }> = { data: [{ id: 'email-id' }] };

    expect(permissive.data).toHaveLength(1);
  });
});
