"use client";

/** Opens the print window. With `answers` off, a class on the root leaves the
 *  answers out of this one printout (the print rules in globals.css). */
function print(answers: boolean) {
  const root = document.documentElement;
  if (!answers) {
    root.classList.add("print-no-answers");
    window.addEventListener("afterprint", () => root.classList.remove("print-no-answers"), { once: true });
  }
  window.print();
}

export function PrintLesson() {
  return (
    <>
      <button type="button" className="btn-text min-w-11" onClick={() => print(true)}>
        Print
      </button>
      <button type="button" className="btn-text" onClick={() => print(false)}>
        Print without answers
      </button>
    </>
  );
}

/** The last line of a printed lesson, so a handout leads back to the page. */
export function PrintedAddress({ url }: { url: string }) {
  return <p className="mt-8 hidden text-t1 break-all print:block">{url}</p>;
}
