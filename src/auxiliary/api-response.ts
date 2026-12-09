import HttpStatusCode from "@auxiliary/http-status-code";
import type { FormErrors } from "@auxiliary/errors";

export interface IApiResponse<T> {
  isSuccess: boolean;
  data: T;
  error?: string;
  httpStatusCode?: HttpStatusCode;
  message: string;
  formErrors?: FormErrors;
}

type ApiResponseOptions<T> = IApiResponse<T>;

export class ApiResponse<T> implements IApiResponse<T> {
  public isSuccess: boolean;
  public data: T;
  public error?: string;
  public httpStatusCode?: HttpStatusCode;
  public message: string;
  public formErrors?: FormErrors;

  constructor(options: ApiResponseOptions<T>) {
    this.isSuccess = options.isSuccess;
    this.data = options.data;
    this.error = options.error;
    this.httpStatusCode = options.httpStatusCode;
    this.message = options.message;
    this.formErrors = options.formErrors;
  }

  static ok<T>(data: T, message = "OK") {
    return new ApiResponse<T>({
      isSuccess: true,
      data,
      message,
      httpStatusCode: HttpStatusCode.OK,
    });
  }

  static created<T>(data: T, message = "Created") {
    return new ApiResponse<T>({
      isSuccess: true,
      data,
      message,
      httpStatusCode: HttpStatusCode.CREATED,
    });
  }

  static accepted<T>(data: T, message = "Accepted") {
    return new ApiResponse<T>({
      isSuccess: true,
      data,
      message,
      httpStatusCode: HttpStatusCode.ACCEPTED,
    });
  }

  static failure(
    httpStatusCode: HttpStatusCode,
    message: string,
    formErrors: FormErrors | null = null,
  ) {
    return new ApiResponse<null>({
      isSuccess: false,
      data: null,
      message,
      error: message,
      httpStatusCode,
      formErrors: formErrors || undefined,
    });
  }

  static badRequest(message = "Bad request", formErrors?: FormErrors) {
    return ApiResponse.failure(HttpStatusCode.BAD_REQUEST, message, formErrors);
  }

  static unauthorized(message = "Unauthorized") {
    return ApiResponse.failure(HttpStatusCode.UNAUTHORIZED, message);
  }

  static forbidden(message = "Forbidden") {
    return ApiResponse.failure(HttpStatusCode.FORBIDDEN, message);
  }

  static notFound(message = "Not found") {
    return ApiResponse.failure(HttpStatusCode.NOT_FOUND, message);
  }

  static conflict(message = "Conflict", formErrors?: FormErrors) {
    return ApiResponse.failure(HttpStatusCode.CONFLICT, message, formErrors);
  }

  static unprocessableEntity(
    message = "Unprocessable entity",
    formErrors?: FormErrors,
  ) {
    return ApiResponse.failure(
      HttpStatusCode.UNPROCESSABLE_ENTITY,
      message,
      formErrors,
    );
  }

  static tooManyRequests(message = "Too many requests") {
    return ApiResponse.failure(HttpStatusCode.TOO_MANY_REQUESTS, message);
  }

  static internal(message = "Internal server error") {
    return ApiResponse.failure(HttpStatusCode.INTERNAL_SERVER_ERROR, message);
  }

  static notImplemented(message = "Not implemented") {
    return ApiResponse.failure(HttpStatusCode.NOT_IMPLEMENTED, message);
  }

  static serviceUnavailable(message = "Service unavailable") {
    return ApiResponse.failure(HttpStatusCode.SERVICE_UNAVAILABLE, message);
  }
}
