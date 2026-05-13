/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Resource<T> = 
  | { status: 'IDLE' }
  | { status: 'LOADING' }
  | { status: 'SUCCESS'; data: T }
  | { status: 'ERROR'; message: string };

export const Resource = {
  loading: <T>(): Resource<T> => ({ status: 'LOADING' }),
  success: <T>(data: T): Resource<T> => ({ status: 'SUCCESS', data }),
  error: <T>(message: string): Resource<T> => ({ status: 'ERROR', message }),
  idle: <T>(): Resource<T> => ({ status: 'IDLE' }),
};
