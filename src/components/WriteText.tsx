import { useEffect, useRef } from 'react';

interface WriteTextProps {
  id?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  text: string;
  className?: string;
  onCharsReady?: (chars: HTMLSpanElement[]) => void;
}

export function WriteText({ id, as: Tag = 'h2', text, className = '', onCharsReady }: WriteTextProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>('.write-char'));
    (el as HTMLElement & { _chars?: HTMLSpanElement[] })._chars = chars;
    onCharsReady?.(chars);
  }, [text, onCharsReady]);

  const words = text.split(' ');

  return (
    <Tag id={id} ref={ref} className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span key={`${word}-${wi}`}>
          <span className="write-word" aria-hidden="true">
            {Array.from(word).map((ch, ci) => (
              <span key={ci} className="write-char">
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
