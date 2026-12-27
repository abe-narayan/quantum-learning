import { isValidElement, type ComponentPropsWithoutRef } from "react";

// A code block as one span per line, so a wrapped line hangs under its start and
// a trailing comment can sit above its line on a phone.
export function CodeBlock({ children, ...props }: ComponentPropsWithoutRef<"pre">) {
  const code = isValidElement<ComponentPropsWithoutRef<"code">>(children) ? children.props : null;
  if (typeof code?.children !== "string") return <pre {...props}>{children}</pre>;

  return (
    <pre {...props}>
      <code className={code.className}>
        {code.children
          .replace(/\r?\n$/, "")
          .split(/\r?\n/)
          .map((line, index) => {
            const [, before, comment] = line.match(/^(\s*|.*?\S\s{2,})((?:#|\/\/).*)$/) ?? [];
            if (comment === undefined) return <span key={index}>{`${line}\n`}</span>;
            return (
              <span key={index} className={before.trim() ? "trailing" : undefined}>
                {before}
                <span className="comment">{`${comment}\n`}</span>
              </span>
            );
          })}
      </code>
    </pre>
  );
}
