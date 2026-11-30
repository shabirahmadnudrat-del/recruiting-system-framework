// Shared settings. Everything company-specific comes from environment variables
// (see .env.example), so the code itself never needs your details in it.

// Admin PIN: there is deliberately NO default. If ADMIN_PIN is not set, every admin
// endpoint refuses, so a fresh deploy is never open to the world.
export const adminPin = () => process.env.ADMIN_PIN || "";
export const pinOk = (req) => {
  const pin = adminPin();
  return !!pin && req.headers.get("x-admin-pin") === pin;
};

// Used in the AI prompts and in the notes posted to your other tools.
export const companyName = () => process.env.COMPANY_NAME || "Your Company";
export const companyAbout = () => process.env.COMPANY_ABOUT || "a small, remote, fast-moving team";

// The Claude model used for the application review and the profile readout.
export const aiModel = () => process.env.AI_MODEL || "claude-sonnet-5";
