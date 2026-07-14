// src/common/constants/http-status.ts
export enum HttpStatus {
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
}

// Temporary or imported Messages constant for your app
export const Messages = {
  GENERAL: {
    INTERNAL_SERVER_ERROR: 'Internal server error occurred',
  },
  AUTH: {
    TOKEN_EXPIRED: 'Token has expired',
    INVALID_TOKEN: 'Invalid token provided',
  },
};