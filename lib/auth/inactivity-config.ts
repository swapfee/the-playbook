// Shared by the server and the browser, so it holds constants only.

// A signed-in session ends after this long without genuine interaction.
export const INACTIVITY_LIMIT_MS = 20 * 60 * 1000;

// The browser reports activity at most this often (leading and trailing edge).
export const ACTIVITY_PING_INTERVAL_MS = 30 * 1000;

// Opening an already-loaded lesson skips the server check if one succeeded this recently.
export const NAVIGATION_RECHECK_MS = 5 * 1000;

export const SESSION_ENDPOINT = "/api/session";

// A custom header makes the keep-alive POST impossible to send cross-site without a CORS preflight.
export const ACTIVITY_HEADER = "x-playbook-activity";

export const TIMED_OUT_LOGIN_PATH = "/auth/login?notice=inactive";

// Same-window messaging. Playback code raises ACTIVITY_EVENT while a video is
// genuinely progressing; anything that gets a 401/403 from a protected endpoint
// raises SESSION_CHECK_EVENT so the guard asks the server whether time is up.
export const ACTIVITY_EVENT = "playbook:activity";
export const SESSION_CHECK_EVENT = "playbook:session-check";

// Tells every tab of this browser about activity or expiry.
export const ACTIVITY_CHANNEL = "playbook-activity";
