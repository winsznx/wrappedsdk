export class WrappedSDKError extends Error {
  public readonly code: string;
  public readonly statusCode?: number;

  constructor(message: string, code: string, statusCode?: number) {
    super(message);
    this.name = 'WrappedSDKError';
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, WrappedSDKError.prototype);
  }
}

export class NetworkError extends WrappedSDKError {
  constructor(message: string, statusCode?: number) {
    super(message, 'NETWORK_ERROR', statusCode);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

export class ContractError extends WrappedSDKError {
  constructor(message: string) {
    super(message, 'CONTRACT_ERROR');
    this.name = 'ContractError';
    Object.setPrototypeOf(this, ContractError.prototype);
  }
}
