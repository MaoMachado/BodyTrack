import { useState } from "react";

interface Props {
  children: React.ReactNode;
  content: React.ReactNode;
}

export default function Tooltips({ children, content }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <section
      className="relative inline-block"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}

      {visible && (
        <article
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56
          bg-gray-800 border border-gray-700 rounded-xl p-3 shadow-xl pointer-events-none"
        >
          {content}
          {/* Triángulo apuntando hacia abajo */}
          <div
            className="absolute top-full left-1/2 -translate-x-1/2
            border-4 border-transparent border-t-gray-700"
          />
        </article>
      )}
    </section>
  );
}
