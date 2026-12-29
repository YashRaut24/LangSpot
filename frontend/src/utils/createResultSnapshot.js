function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
    const words = text.split(/\s+/);
    const lines = [];
    let current = "";

    for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
            if (lines.length === maxLines - 1) break;
        } else {
            current = test;
        }
    }

    if (current) lines.push(current);

    const usedCount = lines.join(" ").split(/\s+/).length;
    if (words.length > usedCount && lines.length > 0) {
        lines[lines.length - 1] = `${lines[lines.length - 1].replace(/[.,;!?]*$/, "")}…`;
    }

    return lines.slice(0, maxLines);
}

export async function downloadResultSnapshot(result) {
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    const width = 1200;
    const height = 630;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const ink = "#1f1d1a";
    const muted = "#665f55";
    const paper = "#fffdf8";
    const bg = "#f6f2ea";
    const tint = "#f2eadc";
    const accent = "#c94c2e";
    const accentSoft = "#fae8e2";
    const sage = "#2f6f5e";
    const sageSoft = "#e3f0ec";
    const border = "#d8cfc0";

    // Parchment background + subtle dot grid
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(31, 29, 26, 0.08)";
    for (let x = 22; x < width; x += 26) {
        for (let y = 22; y < height; y += 26) {
            ctx.beginPath();
            ctx.arc(x, y, 1.4, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Offset solid editorial shadow
    const cardX = 72;
    const cardY = 64;
    const cardW = width - 154;
    const cardH = height - 138;

    ctx.fillStyle = ink;
    drawRoundedRect(ctx, cardX + 12, cardY + 12, cardW, cardH, 28);
    ctx.fill();

    // Main passport card surface
    ctx.fillStyle = paper;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ink;
    ctx.stroke();

    // Brand stamp (top-left)
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cardX + 68, cardY + 62, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = ink;
    ctx.stroke();

    ctx.fillStyle = "#fffdf8";
    ctx.font = '700 24px "Fraunces", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("L", cardX + 68, cardY + 63);

    ctx.fillStyle = ink;
    ctx.font = '700 28px "Fraunces", Georgia, serif';
    ctx.textAlign = "left";
    ctx.fillText("LangSpot", cardX + 104, cardY + 63);

    // Date stamp (top-right)
    const dateLabel = new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
    ctx.fillStyle = muted;
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(`STAMPED · ${dateLabel.toUpperCase()}`, cardX + cardW - 52, cardY + 63);

    // Dashed divider
    ctx.save();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(cardX + 48, cardY + 110);
    ctx.lineTo(cardX + cardW - 48, cardY + 110);
    ctx.stroke();
    ctx.restore();

    // Eyebrow + big serif language name
    ctx.textAlign = "left";
    ctx.fillStyle = muted;
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("DETECTED LANGUAGE", cardX + 52, cardY + 162);

    ctx.fillStyle = ink;
    ctx.font = '700 88px "Fraunces", Georgia, serif';
    ctx.fillText(result.predictedLanguage, cardX + 50, cardY + 232);

    // Tilted circular Match % stamp
    ctx.save();
    ctx.translate(cardX + cardW - 140, cardY + 206);
    ctx.rotate((7 * Math.PI) / 180);

    ctx.fillStyle = sageSoft;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = sage;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = sage;
    ctx.font = '700 40px "Fraunces", Georgia, serif';
    ctx.fillText(`${Math.round(result.confidence)}%`, 0, -10);
    ctx.font = '700 15px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("MATCH", 0, 24);
    ctx.restore();

    // Quoted sentence box
    const boxX = cardX + 48;
    const boxY = cardY + 292;
    const boxW = cardW - 96;
    const boxH = 122;

    ctx.fillStyle = bg;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const quoteLines = wrapText(ctx, `“${result.text.trim()}”`, boxW - 48, 2);
    quoteLines.forEach((line, i) => {
        ctx.fillText(line, boxX + 24, boxY + 26 + i * 36);
    });

    // Top clue word pills (if available)
    const clues = (result.clueWords || []).slice(0, 5);
    if (clues.length > 0) {
        ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textBaseline = "middle";
        let pillX = cardX + 48;
        const pillY = cardY + 452;

        ctx.fillStyle = muted;
        ctx.fillText("TOP CLUES:", pillX, pillY);
        pillX += ctx.measureText("TOP CLUES:").width + 16;

        for (const clue of clues) {
            const label = `${clue.word} · ${Math.round(clue.strength)}%`;
            const pillW = ctx.measureText(label).width + 26;
            if (pillX + pillW > cardX + cardW - 48) break;

            ctx.fillStyle = clue.strength >= 75 ? accentSoft : tint;
            drawRoundedRect(ctx, pillX, pillY - 18, pillW, 36, 18);
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = clue.strength >= 75 ? accent : border;
            ctx.stroke();

            ctx.fillStyle = ink;
            ctx.fillText(label, pillX + 13, pillY);
            pillX += pillW + 10;
        }
    }

    // Trigger download
    const slug = result.predictedLanguage.toLowerCase().replace(/\s+/g, "-");
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `langspot-${slug}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export function buildShareSummary(result) {
    const topClues = (result.clueWords || [])
        .slice(0, 3)
        .map((c) => c.word)
        .join(", ");

    const lines = [
        `LangSpot detected: ${result.predictedLanguage} (${Math.round(result.confidence)}% match)`,
        `"${result.text.trim().slice(0, 140)}${result.text.trim().length > 140 ? "…" : ""}"`,
    ];

    if (topClues) {
        lines.push(`Key clues: ${topClues}`);
    }

    return lines.join("\n");
}