const ALLOWED_EXTENSIONS = [".txt", ".md", ".srt"];
const MAX_FILE_SIZE = 1024 * 1024; // 1 MB

function cleanSrt(raw) {
    return raw
        .replace(/\r\n/g, "\n")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => {
            if (!line) return false;
            if (/^\d+$/.test(line)) return false; // sequence numbers (1, 2, 3...)
            if (/-->/.test(line)) return false; // timestamp lines (00:01:02,000 --> ...)
            return true;
        })
        .map((line) =>
            line
                .replace(/<[^>]+>/g, " ") // <i>, <b>, <font> tags
                .replace(/\{[^}]+\}/g, " ") // {\an8} positioning tags
                .replace(/\s+/g, " ")
                .trim()
        )
        .filter(Boolean)
        .join("\n");
}

function cleanMarkdown(raw) {
    return raw
        .replace(/```[\s\S]*?```/g, " ") // remove fenced code blocks
        .replace(/`([^`]+)`/g, "$1") // unwrap inline code
        .replace(/!\[[^\]]*\]\([^)]+\)/g, " ") // remove images
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // keep link text only
        .replace(/^#{1,6}\s+/gm, "") // remove # headings
        .replace(/^[>*\-+]\s+/gm, "") // remove bullets & blockquotes
        .replace(/[*_~]+/g, "") // remove bold/italic/strike markers
        .replace(/\n{2,}/g, "\n")
        .trim();
}

export async function parseUploadedFile(file) {
    const lowerName = file.name.toLowerCase();
    const ext = ALLOWED_EXTENSIONS.find((e) => lowerName.endsWith(e));

    if (!ext) {
        throw new Error("Please choose a .txt, .md, or .srt file.");
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error("Please choose a file smaller than 1 MB.");
    }

    const rawText = await file.text();
    let cleanedText = rawText.trim();

    if (ext === ".srt") {
        cleanedText = cleanSrt(rawText);
    } else if (ext === ".md") {
        cleanedText = cleanMarkdown(rawText);
    }

    if (!cleanedText) {
        throw new Error("We couldn't find any readable text in that file.");
    }

    const lines = cleanedText.split(/\r?\n/).filter((l) => l.trim());

    // Cap very long movie files so analysis stays snappy
    const maxLines = 150;
    const truncated = lines.length > maxLines;
    const finalText = truncated ? lines.slice(0, maxLines).join("\n") : cleanedText;

    return {
        text: finalText,
        fileName: file.name,
        fileType: ext.replace(".", "").toUpperCase(),
        lineCount: truncated ? maxLines : lines.length,
        truncated,
    };
}