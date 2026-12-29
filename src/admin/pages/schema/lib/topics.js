/**
 * The topics a business is known for. Stored as one string with a topic per
 * line; the server also splits on commas, drops repeats whatever their case,
 * and refuses more than `MAX_TOPICS`.
 */
export const MAX_TOPICS = 10;

/** The longest topic the server accepts. */
export const TOPIC_LENGTH = 100;

/**
 * @param {string} text Topics separated by new lines or commas.
 * @return {string[]} The topics, trimmed, each one once.
 */
export function parseTopics(text) {
  const topics = new Map();

  String(text ?? "")
    .split(/[\r\n,]+/)
    .map((topic) => topic.trim().replace(/\s+/g, " "))
    .filter(Boolean)
    .forEach((topic) => {
      const key = topic.toLowerCase();

      if (!topics.has(key)) {
        topics.set(key, topic);
      }
    });

  return [...topics.values()];
}
