import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface TypewriterTextProps {
  text: string;
  className?: string;
  tag?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  speed?: number; // ms per char
  delay?: number;
  showCursor?: boolean;
  onComplete?: () => void;
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  className = "",
  tag = "div",
  speed = 22,
  delay = 0,
  showCursor = true,
  onComplete,
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let charIndex = 0;
    setDisplayedText("");
    setIsTyping(true);

    const startTyping = () => {
      const typeNextChar = () => {
        if (charIndex < text.length) {
          setDisplayedText(text.slice(0, charIndex + 1));
          charIndex++;
          timeoutId = setTimeout(typeNextChar, speed);
        } else {
          setIsTyping(false);
          if (onComplete) onComplete();
        }
      };

      if (delay > 0) {
        timeoutId = setTimeout(typeNextChar, delay);
      } else {
        typeNextChar();
      }
    };

    // Use GSAP timeline or requestAnimationFrame for smooth trigger
    const ctx = gsap.context(() => {
      startTyping();
    }, elementRef);

    return () => {
      clearTimeout(timeoutId);
      ctx.revert();
    };
  }, [text, speed, delay]);

  const Tag: any = tag;

  return (
    <Tag ref={elementRef as any} className={`inline-flex items-center flex-wrap ${className}`}>
      <span>{displayedText}</span>
      {showCursor && isTyping && (
        <span
          aria-hidden="true"
          className="inline-block w-2.5 h-5 ml-1 bg-[#F5B6D0] animate-pulse rounded-xs align-middle shadow-[0_0_8px_rgba(245,182,208,0.8)]"
        />
      )}
    </Tag>
  );
};
