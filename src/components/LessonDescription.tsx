import type { LessonDescriptionBlock } from "../lesson-types";

type LessonDescriptionProps = {
  id: string;
  blocks: LessonDescriptionBlock[] | undefined;
};

function visibleBlocks(blocks: LessonDescriptionBlock[] | undefined) {
  if (!Array.isArray(blocks)) return [];
  return blocks.flatMap((block): LessonDescriptionBlock[] => {
    if (block?.type === "paragraph" && typeof block.text === "string" && block.text.trim()) {
      return [block];
    }
    if (block?.type === "list" && Array.isArray(block.items)) {
      const items = block.items.filter((item) => typeof item === "string" && item.trim());
      return items.length ? [{ type: "list", items }] : [];
    }
    return [];
  });
}

// Plain-text description under a lesson video. Renders nothing until a lesson has one.
export default function LessonDescription({ id, blocks }: LessonDescriptionProps) {
  const content = visibleBlocks(blocks);
  if (content.length === 0) return null;

  const headingId = `${id}-description-title`;
  return (
    <section className="lesson-description" aria-labelledby={headingId}>
      <h3 id={headingId} className="lesson-description__title">
        About this lesson
      </h3>
      {content.map((block, index) =>
        block.type === "paragraph" ? (
          <p key={index}>{block.text}</p>
        ) : (
          <ul key={index}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </section>
  );
}
