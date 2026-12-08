import "server-only";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export interface Organization {
  name: string;
  description?: string;
  adminUser: Types.ObjectId;
  members: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<Organization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 512,
    },
    adminUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
      index: true,
    },
  },
  { timestamps: true },
);

export type OrganizationDocument = HydratedDocument<Organization>;

export const OrganizationModel: Model<Organization> =
  (models.Organization as Model<Organization> | undefined) ??
  model<Organization>("Organization", organizationSchema);
