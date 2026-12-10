import type { Query, QueryFilter } from "mongoose";
import { AppError } from "@auxiliary/errors";

type ListQuery = Pick<Query<unknown, unknown>, "and" | "sort" | "limit" | "skip">;

const reservedParams = new Set(["sort", "limit", "offset"]);
const filterKeyPattern =
  /^([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)*)(?:\[(eq|gt|gte|lt|lte)\])?$/;

export class ApiFeatures<TQuery extends ListQuery> {
  constructor(
    public readonly query: TQuery,
    private readonly params: URLSearchParams,
  ) {}

  filter(allowedFields: readonly string[]): this {
    const filters: QueryFilter<unknown>[] = [];

    for (const [key, value] of this.params) {
      if (reservedParams.has(key)) continue;

      const [, field, operator] = filterKeyPattern.exec(key) ?? [];
      if (!field || !allowedFields.includes(field)) {
        throw AppError.badRequest(`Invalid filter: ${key}`);
      }

      filters.push({ [field]: operator ? { [`$${operator}`]: value } : value });
    }

    if (filters.length > 0) this.query.and(filters);
    return this;
  }

  sort(allowedFields: readonly string[]): this {
    const value = this.getParam("sort");
    if (value === undefined) return this;

    const fields = value.split(",").map((entry): [string, 1 | -1] => {
      const token = entry.trim();
      const descending = token.startsWith("-");
      const field = descending ? token.slice(1) : token;
      if (!field || !allowedFields.includes(field)) {
        throw AppError.badRequest(`Invalid sort field: ${token}`);
      }

      return [field, descending ? -1 : 1];
    });

    this.query.sort(fields);
    return this;
  }

  limit(): this {
    const limit = this.getIntegerParam("limit", 1);
    if (limit !== undefined) this.query.limit(limit);
    return this;
  }

  offset(): this {
    const offset = this.getIntegerParam("offset", 0);
    if (offset !== undefined) this.query.skip(offset);
    return this;
  }

  private getIntegerParam(name: "limit" | "offset", minimum: number) {
    const value = this.getParam(name);
    if (value === undefined) return;

    const parsedValue = Number(value);
    if (
      !/^\d+$/.test(value) ||
      !Number.isSafeInteger(parsedValue) ||
      parsedValue < minimum
    ) {
      throw AppError.badRequest(
        `${name} must be an integer of at least ${minimum}`,
      );
    }

    return parsedValue;
  }

  private getParam(name: "sort" | "limit" | "offset"): string | undefined {
    const values = this.params.getAll(name);
    if (values.length > 1) {
      throw AppError.badRequest(`${name} must be provided at most once`);
    }

    return values[0];
  }
}