export const ANNOUNCEMENT_TITLE_MAX_LENGTH = 120;
export const ANNOUNCEMENT_MESSAGE_MAX_LENGTH = 2000;

export const ANNOUNCEMENT_AUDIENCES = ["all", "admin_phones"] as const;
export type AnnouncementAudience = (typeof ANNOUNCEMENT_AUDIENCES)[number];

export type AnnouncementContent = {
  title: string;
  message: string;
  audience: AnnouncementAudience;
  linkPath: string | null;
};

export type AnnouncementValidationResult =
  | { ok: true; data: AnnouncementContent }
  | { ok: false; error: string };

export function validateAnnouncementContent(input: unknown): AnnouncementValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Enter a title and message." };
  }

  const content = input as Record<string, unknown>;
  if (typeof content.title !== "string" || typeof content.message !== "string") {
    return { ok: false, error: "Enter a title and message." };
  }

  const title = content.title.trim();
  const message = content.message.trim();

  if (!title || !message) {
    return { ok: false, error: "Title and message cannot be empty." };
  }
  if (title.length > ANNOUNCEMENT_TITLE_MAX_LENGTH) {
    return { ok: false, error: `Title must be ${ANNOUNCEMENT_TITLE_MAX_LENGTH} characters or fewer.` };
  }
  if (message.length > ANNOUNCEMENT_MESSAGE_MAX_LENGTH) {
    return { ok: false, error: `Message must be ${ANNOUNCEMENT_MESSAGE_MAX_LENGTH} characters or fewer.` };
  }

  const audience: AnnouncementAudience = content.audience === "admin_phones" ? "admin_phones" : "all";
  let linkPath: string | null = null;
  if (typeof content.linkPath === "string" && content.linkPath.trim()) {
    const raw = content.linkPath.trim();
    if (!/^\/[A-Za-z0-9/_?=&.-]*$/.test(raw) || raw.length > 200 || raw.startsWith("//")) {
      return { ok: false, error: "The tap link must be a page on this site, starting with /, for example /courses/math-251." };
    }
    linkPath = raw;
  }

  return { ok: true, data: { title, message, audience, linkPath } };
}
