import HttpStatusCode from "@auxiliary/http-status-code";

export interface FormErrors {
  [key: string]: string;
}

interface AppErrorOptions {
  isOperational?: boolean;
  httpStatusCode?: HttpStatusCode;
  formErrors?: FormErrors;
  message: string;
}

export class AppError extends Error {
  public isOperational: boolean;
  public httpStatusCode: HttpStatusCode;
  public formErrors?: FormErrors;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = "AppError";
    this.isOperational = options.isOperational ?? true;
    this.httpStatusCode =
      options.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR;
    this.formErrors = options.formErrors;
  }

  static badRequest(message = "Bad request", formErrors?: FormErrors) {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.BAD_REQUEST,
      formErrors,
    });
  }

  static unauthorized(message = "Unauthorized") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.UNAUTHORIZED,
    });
  }

  static forbidden(message = "Forbidden") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.FORBIDDEN,
    });
  }

  static notFound(message = "Not found") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.NOT_FOUND,
    });
  }

  static methodNotAllowed(message = "Method not allowed") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.METHOD_NOT_ALLOWED,
    });
  }

  static conflict(message = "Conflict", formErrors?: FormErrors) {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.CONFLICT,
      formErrors,
    });
  }

  static unprocessableEntity(
    message = "Unprocessable entity",
    formErrors?: FormErrors,
  ) {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.UNPROCESSABLE_ENTITY,
      formErrors,
    });
  }

  static tooManyRequests(message = "Too many requests") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.TOO_MANY_REQUESTS,
    });
  }

  static internal(message = "Internal server error") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.INTERNAL_SERVER_ERROR,
      isOperational: false,
    });
  }

  static notImplemented(message = "Not implemented") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.NOT_IMPLEMENTED,
    });
  }

  static serviceUnavailable(message = "Service unavailable") {
    return new AppError({
      message,
      httpStatusCode: HttpStatusCode.SERVICE_UNAVAILABLE,
    });
  }
}
