export default function AnimatedWords({
  words,
  startDelay,
}: {
  words: readonly string[];
  startDelay: number;
}) {
  return words.map((word, index) => (
    <span key={`${word}-${index}`}>
      <span className="animated-word" style={{ animationDelay: `${startDelay + index * 0.15}s` }}>
        {word}
      </span>
      {index < words.length - 1 ? " " : null}
    </span>
  ));
}
