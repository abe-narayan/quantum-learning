import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";

type Parent = ReactElement<ComponentPropsWithoutRef<"td">>;

const elements = (children: ReactNode) => Children.toArray(children).filter(isValidElement) as Parent[];

/** The markup of a cell that is one formula. */
const formula = (value: ReactNode) =>
  isValidElement(value) ? (value.props as { html?: string }).html : undefined;

/** What a cell shows, near enough to judge its length. */
function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (!isValidElement(node)) return "";
  return formula(node)?.replace(/<[^>]*>/g, "") ?? text((node.props as { children?: ReactNode }).children);
}

/** A row head that is a bare number says nothing on its own. */
const isNumber = (value: ReactNode) => /^\s*[−-]?\d[\d.,×−]*[%°]?\s*$/.test(text(value));

// Three columns fit a phone only while their rows are short. A longer row
// scrolls, or wraps into slivers.
const isWordy = (body: Parent) =>
  elements(body.props.children).some((row) => text(row.props.children).length >= 30);

// A table of four or more columns, or a wordy one of three, reads in a narrow
// box as one record per row, each value beside its column's name (globals.css).
// `display: block` can drop a table's meaning for a screen reader, so the roles
// are spelled out.
function records(headers: Parent[], body: Parent) {
  const name = headers[0].props.children;

  return (
    <>
      <thead role="rowgroup">
        <tr role="row">{headers.map((th) => cloneElement(th, { role: "columnheader" }))}</tr>
      </thead>
      <tbody role="rowgroup">
        {elements(body.props.children).map((row) => (
          <tr role="row" key={row.key}>
            {elements(row.props.children).map(({ key, props }, column) =>
              column === 0 ? (
                <th key={key} scope="row" role="rowheader" style={props.style}>
                  {isNumber(props.children) ? (
                    <span aria-hidden="true" className="cell-name">
                      {name}
                      {formula(name) ? " = " : " "}
                    </span>
                  ) : null}
                  {props.children}
                </th>
              ) : (
                <td key={key} role="cell" style={props.style}>
                  <span aria-hidden="true" className="cell-label">
                    {headers[column]?.props.children}
                  </span>
                  <span>{props.children}</span>
                </td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </>
  );
}

// A wide table scrolls in its own box, never the page. The box takes a tab stop
// because only Firefox lets the keyboard reach a scroll container without one.
// `group`, not `region`: a region is a page landmark, and a lesson can have five
// tables.
export function Table({ children, ...props }: ComponentPropsWithoutRef<"table">) {
  const [head, body] = elements(children);
  const headers = elements(elements(head?.props.children)[0]?.props.children);
  // "three" stacks only on a phone, and not beside the contents rail.
  const three = headers.length === 3 && body !== undefined && isWordy(body);
  const stacked = body && (headers.length > 3 || three) ? records(headers, body) : null;

  return (
    <div
      role="group"
      aria-label="Scrollable table"
      tabIndex={0}
      className={three ? "table-scroll three overflow-x-auto" : "table-scroll overflow-x-auto"}
    >
      <table {...props} {...(stacked ? { role: "table", className: "records" } : null)}>
        {stacked ?? children}
      </table>
    </div>
  );
}
