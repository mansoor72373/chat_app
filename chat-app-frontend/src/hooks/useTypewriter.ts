import { useState, useEffect, useRef } from 'react';

export function useTypewriter(fullText: string, speed = 3) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);
  const prevTextRef = useRef('');

  useEffect(() => {
    if (!fullText) {
      setDisplayed('');
      return;
    }

    // If text was extended (streaming update), continue from current index
    if (fullText.startsWith(prevTextRef.current) && prevTextRef.current.length > 0) {
      // just let the existing interval continue — it will catch up
    } else {
      // Fresh text — restart
      indexRef.current = 0;
      setDisplayed('');
    }
    prevTextRef.current = fullText;

    const id = setInterval(() => {
      indexRef.current++;
      setDisplayed(fullText.slice(0, indexRef.current));
      if (indexRef.current >= fullText.length) clearInterval(id);
    }, speed);

    return () => clearInterval(id);
  }, [fullText, speed]);

  return displayed;
}
