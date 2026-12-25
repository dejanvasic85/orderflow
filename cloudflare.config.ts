import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

const sharedEnvValue = {
  AWS_REGION: bindings.text("ap-southeast-2"),
  SES_FROM_ADDRESS: bindings.text("noreply@bwow.au"),
  R2_BUCKET_NAME: bindings.text("orderflow-assets"),
  R2_PUBLIC_BASE_URL: bindings.text("https://pub-8ed295401d494d38a2bf577dd8b8d502.r2.dev"),
} as const;

const productionSiteUrl = "https://bwow.app";

// Declared as secrets so that .env.local supplies every value in local development.
const localEnvValue = {
  AWS_REGION: bindings.secret(),
  SES_FROM_ADDRESS: bindings.secret(),
  R2_BUCKET_NAME: bindings.secret(),
  R2_PUBLIC_BASE_URL: bindings.secret(),
  SITE_URL: bindings.secret(),
  MAILPIT_API_URL: bindings.secret(),
} as const;

const deployedEnv = (isPreview: boolean | undefined) => ({
  ...sharedEnvValue,
  // The deploy-preview workflow sets SITE_URL to the Preview's own URL.
  SITE_URL: bindings.text(
    isPreview ? (process.env.SITE_URL ?? productionSiteUrl) : productionSiteUrl,
  ),
});

export default defineConfig(({ isPreview, mode }) => ({
  worker: {
    name: "orderflow",
    entrypoint,
    compatibilityDate: "2025-09-02",
    compatibilityFlags: ["nodejs_compat"],
    previewUrls: true,
    observability: {
      enabled: true,
      headSamplingRate: 1,
      // invocationLogs duplicates our own "request"/"handled" log in worker.ts.
      logs: { enabled: true, headSamplingRate: 1, persist: true, invocationLogs: false },
      traces: { enabled: true, headSamplingRate: 1, persist: true },
    },
    // Previews get no custom domain, so they never take over the production one.
    domains: isPreview ? [] : ["bwow.app"],
    env: {
      ...(mode === "development" ? localEnvValue : deployedEnv(isPreview)),
      SUPABASE_SECRET_KEY: bindings.secret(),
      R2_ACCOUNT_ID: bindings.secret(),
      R2_ACCESS_KEY_ID: bindings.secret(),
      R2_SECRET_ACCESS_KEY: bindings.secret(),
      AWS_ACCESS_KEY_ID: bindings.secret(),
      AWS_SECRET_ACCESS_KEY: bindings.secret(),
    },
  },
}));
