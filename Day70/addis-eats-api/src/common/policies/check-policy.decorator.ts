import { SetMetadata } from "@nestjs/common";

export const POLICY_KEY = "required_policy";
export const CheckPolicy = (policy: string) => SetMetadata(POLICY_KEY, policy);
