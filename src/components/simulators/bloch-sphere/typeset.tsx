/** A plain sentence with φ in italic and the axis of a rotation as a subscript. */
export const typeset = (text: string) =>
  text.split(/(φ|R_[xyz])/).map((part, i) => {
    if (part === "φ") return <i key={i}>φ</i>;
    if (!part.startsWith("R_")) return part;
    return (
      <span key={i}>
        R<sub>{part[2]}</sub>
      </span>
    );
  });
