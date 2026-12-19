import { Fragment } from "react";

// Shows the text of an answer. The AI sometimes uses simple Markdown (lists,
// **bold**, `code`), so we turn that into real HTML elements. React treats all
// text as plain text, so an answer can never put its own HTML on the page.

// Finds **bold**, `code` and source labels like [S1] inside a line
const SPECIAL_PARTS = /(\*\*[^*]+\*\*|`[^`]+`|\[S\d+\])/;

const BULLET = /^\s*[-*•]\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;

// Groups the lines into blocks: paragraphs, lists and code
function readBlocks(content) {
  const blocks = [];
  let isInsideCode = false;

  function addLine(type, line) {
    const lastBlock = blocks.at(-1);
    if (lastBlock?.type === type) {
      lastBlock.lines.push(line);
    } else {
      blocks.push({ type, lines: [line] });
    }
  }

  for (const line of content.split("\n")) {
    if (line.trim().startsWith("```")) {
      isInsideCode = !isInsideCode;
    } else if (isInsideCode) {
      addLine("code", line);
    } else if (line.trim() === "") {
      // An empty line ends a paragraph
      blocks.push({ type: "empty", lines: [] });
    } else if (BULLET.test(line)) {
      addLine("bullets", line.replace(BULLET, ""));
    } else if (NUMBER.test(line)) {
      addLine("numbers", line.replace(NUMBER, ""));
    } else {
      addLine("paragraph", line.replace(/^#+\s+/, ""));
    }
  }
  return blocks.filter((block) => block.type !== "empty");
}

// renderLabel receives a label like "S1" and returns the button for it
export function AnswerText({ content, renderLabel }) {
  function renderLine(line) {
    return line.split(SPECIAL_PARTS).map((part, index) => {
      if (/^\[S\d+\]$/.test(part)) {
        return <Fragment key={index}>{renderLabel(part.slice(1, -1))}</Fragment>;
      }
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (/^`[^`]+`$/.test(part)) {
        return (
          <code key={index} className="rounded-sm bg-primary-soft px-1 text-[0.9em]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  }

  return (
    <div className="space-y-3 text-lg leading-relaxed wrap-anywhere">
      {readBlocks(content).map((block, index) => {
        if (block.type === "code") {
          return (
            <pre key={index} className="overflow-x-auto rounded-sm bg-primary-soft p-4 text-sm">
              {block.lines.join("\n")}
            </pre>
          );
        }
        if (block.type === "bullets" || block.type === "numbers") {
          const List = block.type === "bullets" ? "ul" : "ol";
          return (
            <List
              key={index}
              className={`space-y-1.5 pl-6 ${block.type === "bullets" ? "list-disc" : "list-decimal"}`}
            >
              {block.lines.map((line, lineIndex) => (
                <li key={lineIndex}>{renderLine(line)}</li>
              ))}
            </List>
          );
        }
        return (
          <p key={index}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                {renderLine(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
