import "server-only";
import {
  Schema,
  model,
  models,
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";
import type { InvitationDto } from "@dtos/invitation-dtos";

export const invitationStatuses = ["pending", "accepted", "rejected"] as const;

export type InvitationStatus = (typeof invitationStatuses)[number];

export interface Invitation {
  fromUser: Types.ObjectId;
  destUser: Types.ObjectId;
  organization: Types.ObjectId;
  description?: string;
  status: InvitationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<Invitation>(
  {
    fromUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    destUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 512,
    },
    status: {
      type: String,
      enum: invitationStatuses,
      default: "pending",
      required: true,
    },
  },
  { timestamps: true },
);

invitationSchema.index({ destUser: 1, status: 1 });
invitationSchema.index(
  { organization: 1, destUser: 1 },
  { unique: true, partialFilterExpression: { status: "pending" } },
);

export type InvitationDocument = HydratedDocument<Invitation>;

export const InvitationModel: Model<Invitation> =
  (models.Invitation as Model<Invitation> | undefined) ??
  model<Invitation>("Invitation", invitationSchema);

export function toInvitationDto(
  invitation: Invitation & { _id: Types.ObjectId },
): InvitationDto {
  return {
    id: String(invitation._id),
    fromUserId: String(invitation.fromUser),
    destUserId: String(invitation.destUser),
    organizationId: String(invitation.organization),
    description: invitation.description ?? null,
    status: invitation.status,
    createdAt: invitation.createdAt.toISOString(),
  };
}
