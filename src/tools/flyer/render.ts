import {
  INK,
  MUSTARD,
  PHOTO_ASPECT_RATIO,
  PHOTO_MASK,
  type Box,
  type FlyerBackground,
  type FlyerContent,
  type FlyerFormat,
} from "./model";

export type QrMatrix = boolean[][];
export function renderFlyer(
  ctx: CanvasRenderingContext2D,
  content: FlyerContent,
  format: FlyerFormat,
  background: FlyerBackground,
  photo: ImageBitmap,
  qr: QrMatrix | null,
) {
  const { width: w, height: h, layout: l } = format;
  ctx.canvas.width = w;
  ctx.canvas.height = h;
  ctx.fillStyle = background.paper;
  ctx.fillRect(0, 0, w, h);
  const path = (d: string, color: string, stroke = false, line = 0.003) => {
    ctx.save();
    const shape = new Path2D();
    shape.addPath(new Path2D(d), new DOMMatrix().scale(w, h));
    ctx.resetTransform();
    ctx.lineWidth = line * w;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stroke) {
      ctx.strokeStyle = color;
      ctx.stroke(shape);
    } else {
      ctx.fillStyle = color;
      ctx.fill(shape);
    }
    ctx.restore();
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, color: string) => {
    ctx.beginPath();
    ctx.ellipse(x * w, y * h, rx * w, ry * h, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const rounded = (b: Box, radius: number, color: string) => {
    ctx.beginPath();
    ctx.roundRect(b[0] * w, b[1] * h, b[2] * w, b[3] * h, radius * w);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const fitLines = (
    value: string,
    bw: number,
    bh: number,
    size: number,
    weight = 400,
    singleLine = false,
  ) => {
    let fontSize = size * w;
    let lines: string[] = [];
    const wrap = () => {
      ctx.font = `${weight} ${fontSize}px Gabarito`;
      lines = [];
      if (singleLine) {
        lines = [value.replace(/\s+/g, " ")];
        return;
      }
      for (const paragraph of value.split("\n")) {
        let line = "";
        for (const word of paragraph.split(/\s+/)) {
          if (line && ctx.measureText(`${line} ${word}`).width > bw) {
            lines.push(line);
            line = "";
          }
          if (ctx.measureText(word).width <= bw) {
            line += (line ? " " : "") + word;
          } else {
            for (const char of word) {
              if (line && ctx.measureText(line + char).width > bw) {
                lines.push(line);
                line = "";
              }
              line += char;
            }
          }
        }
        lines.push(line.trim());
      }
    };
    wrap();
    while (
      (lines.length * fontSize * 1.13 > bh ||
        lines.some((line) => ctx.measureText(line).width > bw)) &&
      fontSize > 1
    ) {
      fontSize *= 0.94;
      wrap();
    }
    return { fontSize, lines };
  };
  const text = (
    value: string,
    b: Box,
    size: number,
    weight = 400,
    align: CanvasTextAlign = "left",
    color = INK,
    singleLine = false,
  ) => {
    const [x, y, bw, bh] = b.map((v, i) => v * (i % 2 ? h : w));
    const { fontSize, lines } = fitLines(value, bw, bh, size, weight, singleLine);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, bw, bh);
    ctx.clip();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        x + (align === "center" ? bw / 2 : 0),
        y + fontSize * 0.82 + i * fontSize * 1.13,
      ),
    );
    ctx.restore();
    return fontSize;
  };
  const [leafX, leafY, leafW, leafH] = l.leaf;
  path(
    `M ${leafX} ${leafY} Q ${leafX + leafW} ${leafY} ${leafX + leafW} ${leafY + leafH} Q ${leafX} ${leafY + leafH} ${leafX} ${leafY}`,
    background.leaf,
  );
  ellipse(1.015, 0.105, 0.215, 0.12, MUSTARD);
  const [tx, ty, tw, th] = l.title;
  const titleSize = text(
    content.title[0],
    [tx, ty, tw, th * 0.49],
    l.titleSize * 0.8,
    800,
    "left",
    INK,
    true,
  );
  const secondY = ty + (titleSize * 0.96) / h;
  text(content.title[1], [tx, secondY, tw, ty + th - secondY], l.titleSize, 800, "left", INK, true);
  path(
    `M ${tx} ${ty + th + 0.026} Q ${tx + 0.14} ${ty + th + 0.005} ${tx + 0.24} ${ty + th + 0.022}`,
    MUSTARD,
    true,
    0.0035,
  );
  text(content.place, l.place, 0.049);
  const [px, py, pw] = l.photo;
  const maskW = pw * w;
  const maskH = maskW / PHOTO_ASPECT_RATIO;
  const scale = Math.max(maskW / photo.width, maskH / photo.height);
  const imageW = photo.width * scale;
  const imageH = photo.height * scale;
  ctx.save();
  const mask = new Path2D();
  mask.addPath(
    new Path2D(PHOTO_MASK),
    new DOMMatrix().translate(px * w, py * h).scale(maskW, maskH),
  );
  ctx.clip(mask);
  ctx.drawImage(
    photo,
    px * w + (maskW - imageW) / 2,
    py * h + (maskH - imageH) / 2,
    imageW,
    imageH,
  );
  ctx.restore();
  ellipse(...l.lilac, background.lilac);
  rounded(l.schedule, 0.09, background.pill);
  const [sx, sy, sw, sh] = l.schedule;
  const pillX = sx * w;
  const pillY = sy * h;
  const pillW = sw * w;
  const pillH = sh * h;
  const iconSize = Math.min(w * 0.068, pillH * 0.56);
  const iconGap = w * 0.026;
  const padX = w * 0.038;
  const padY = pillH * 0.16;
  const maxTextW = Math.max(1, pillW - 2 * padX - iconSize - iconGap);
  const maxTextH = Math.max(1, pillH - 2 * padY);
  const { fontSize: schedSize, lines: schedLines } = fitLines(
    content.schedule,
    maxTextW,
    maxTextH,
    0.036,
    400,
  );
  ctx.font = `400 ${schedSize}px Gabarito`;
  const schedTextW = Math.max(0, ...schedLines.map((line) => ctx.measureText(line).width));
  const groupW = iconSize + iconGap + schedTextW;
  const groupX = pillX + (pillW - groupW) / 2;
  ctx.save();
  ctx.translate(groupX, pillY + (pillH - iconSize) / 2);
  ctx.scale(iconSize, iconSize);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.045;
  ctx.lineCap = "round";
  ctx.stroke(
    new Path2D(
      "M .08 .15 H .92 Q 1 .15 1 .25 V .91 Q 1 1 .91 1 H .09 Q 0 1 0 .91 V .25 Q 0 .15 .08 .15 M 0 .38 H 1 M .22 0 V .25 M .78 0 V .25",
    ),
  );
  for (let y = 0.52; y < 0.9; y += 0.18)
    for (let x = 0.2; x < 0.9; x += 0.2) {
      ctx.beginPath();
      ctx.arc(x, y, 0.025, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    }
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(pillX, pillY, pillW, pillH);
  ctx.clip();
  ctx.font = `400 ${schedSize}px Gabarito`;
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const capH = schedSize * 0.72;
  const lineStep = schedSize * 1.13;
  const schedTextH = capH + (schedLines.length - 1) * lineStep;
  const textCenterX = groupX + iconSize + iconGap + schedTextW / 2;
  const firstBaselineY = pillY + (pillH - schedTextH) / 2 + capH;
  schedLines.forEach((line, i) => ctx.fillText(line, textCenterX, firstBaselineY + i * lineStep));
  ctx.restore();
  const [hx, hy, hw] = l.highlight;
  ctx.save();
  ctx.translate((hx + hw / 2) * w, hy * h - w * 0.045);
  ctx.scale(w * 0.024, w * 0.024);
  ctx.fillStyle = MUSTARD;
  ctx.beginPath();
  ctx.arc(-1.8, 0, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cbd2b8";
  ctx.fill(new Path2D("M -.65 .45 A .65 .65 0 0 1 .65 .45 Z"));
  ctx.fillStyle = "#cbdde5";
  ctx.fill(new Path2D("M 1.2 -.6 Q 2.4 -.6 2.4 .6 Q 1.2 .6 1.2 -.6 Z"));
  ctx.restore();
  text(content.highlight, l.highlight, 0.034, 700, "center");
  text(content.note, l.note, 0.032, 400, "center");
  const [nx, ny, nw, nh] = l.note;
  path(
    `M ${nx + 0.04} ${ny + nh + 0.012} C ${nx + nw * 0.45} ${ny + nh + 0.017} ${nx + nw * 0.7} ${ny + nh + 0.002} ${nx + nw - 0.02} ${ny + nh + 0.009}`,
    MUSTARD,
    true,
    0.002,
  );
  rounded(l.contact, 0.045, INK);
  const [cx, cy, cw, ch] = l.contact;
  const contactX = cx * w;
  const contactY = cy * h;
  const contactW = cw * w;
  const contactH = ch * h;
  const labelMaxW = Math.max(1, contactW - w * 0.05);
  const hasContactLabel = content.contactLabel.trim().length > 0;
  const { fontSize: labelSize, lines: labelLines } = hasContactLabel
    ? fitLines(content.contactLabel, labelMaxW, contactH * 0.34, 0.03, 400)
    : { fontSize: 0, lines: [] };
  const phoneIconSize = Math.min(w * 0.032, contactH * 0.27);
  const phoneIconGap = w * 0.015;
  const phoneMaxW = Math.max(1, labelMaxW - phoneIconSize - phoneIconGap);
  const phoneTargetPx = Math.min(0.035 * w, contactH * 0.32);
  ctx.font = `600 ${phoneTargetPx}px Gabarito`;
  const rawPhoneW = ctx.measureText(content.contactPhone).width;
  const phoneSizePx = Math.max(
    phoneTargetPx * 0.55,
    rawPhoneW > 0
      ? Math.min(phoneTargetPx, phoneTargetPx * (phoneMaxW / rawPhoneW))
      : phoneTargetPx,
  );
  ctx.font = `600 ${phoneSizePx}px Gabarito`;
  const phoneWidthPx = Math.min(phoneMaxW, ctx.measureText(content.contactPhone).width);
  const labelCapH = labelSize * 0.72;
  const labelLineStep = labelSize * 1.13;
  const labelBlockH = hasContactLabel ? labelCapH + (labelLines.length - 1) * labelLineStep : 0;
  const phoneCapH = phoneSizePx * 0.72;
  const phoneRowH = Math.max(phoneIconSize, phoneCapH);
  const contactGap = hasContactLabel ? Math.min(w * 0.022, contactH * 0.16) : 0;
  const contactStackH = labelBlockH + contactGap + phoneRowH;
  const contactStackTop = contactY + (contactH - contactStackH) / 2;
  if (hasContactLabel) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(contactX + w * 0.025, contactY, labelMaxW, contactH);
    ctx.clip();
    ctx.font = `400 ${labelSize}px Gabarito`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    labelLines.forEach((line, i) =>
      ctx.fillText(line, contactX + contactW / 2, contactStackTop + labelCapH + i * labelLineStep),
    );
    ctx.restore();
  }
  const phoneGroupW = phoneIconSize + (phoneWidthPx > 0 ? phoneIconGap + phoneWidthPx : 0);
  const phoneGroupX = contactX + (contactW - phoneGroupW) / 2;
  const phoneRowCenterY = contactStackTop + labelBlockH + contactGap + phoneRowH / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(phoneGroupX + phoneIconSize + phoneIconGap, contactY, phoneMaxW, contactH);
  ctx.clip();
  ctx.font = `600 ${phoneSizePx}px Gabarito`;
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(
    content.contactPhone,
    phoneGroupX + phoneIconSize + phoneIconGap,
    phoneRowCenterY + phoneCapH / 2,
  );
  ctx.restore();
  ctx.save();
  ctx.translate(phoneGroupX, phoneRowCenterY - phoneIconSize * 0.54);
  ctx.scale(phoneIconSize, phoneIconSize);
  ctx.fillStyle = "#fff";
  ctx.fill(
    new Path2D(
      "M .05 0 L .3 .02 L .42 .32 L .26 .49 Q .45 .8 .7 .82 L .84 .67 L 1 .82 Q .99 1.2 .65 1.04 Q .08 .82 0 .24 Z",
    ),
  );
  ctx.restore();
  path(
    `M 0 ${l.band + 0.016} C .22 ${l.band - 0.085} .32 ${l.band + 0.055} .61 ${l.band + 0.015} Q .82 ${l.band - 0.004} 1 ${l.band + 0.09} V 1 H 0 Z`,
    background.band,
  );
  if (qr) {
    const [qx, qy, qw, qh] = l.qr;
    const side = Math.min(qw * w, qh * h);
    ctx.beginPath();
    ctx.roundRect(qx * w, qy * h, side, side, side * 0.08);
    ctx.fillStyle = "#fff";
    ctx.fill();
    const module = (side * 0.87) / qr.length;
    const offset = (side - module * qr.length) / 2;
    ctx.fillStyle = INK;
    qr.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark)
          ctx.fillRect(
            qx * w + offset + x * module,
            qy * h + offset + y * module,
            module + 0.25,
            module + 0.25,
          );
      }),
    );
    text(content.qrLabel, l.qrLabel, 0.031);
    const [ax, ay, aw, ah] = l.qrArrow;
    path(
      `M ${ax} ${ay} Q ${ax - aw * 0.4} ${ay + ah} ${ax - aw} ${ay + ah * 0.5} l .016 -.009 M ${ax - aw} ${ay + ah * 0.5} l .01 .016`,
      INK,
      true,
      0.003,
    );
  }
  const [fx, fy, fw, fh] = qr ? l.signature : l.signatureWithoutQr;
  const lx = fx + fw / 2,
    ly = fy - 0.022;
  ctx.save();
  ctx.translate(lx * w, ly * h);
  ctx.scale(w * 0.08, w * 0.08);
  ctx.lineWidth = 0.022;
  ctx.strokeStyle = INK;
  ctx.stroke(
    new Path2D(
      "M 0 0 C -.28 -.2 -.3 -.45 0 -.72 C .3 -.45 .28 -.2 0 0 M 0 0 C -.4 .03 -.65 -.19 -.66 -.53 C -.3 -.51 -.06 -.3 0 0 M 0 0 C .4 .03 .65 -.19 .66 -.53 C .3 -.51 .06 -.3 0 0 M 0 0 C -.42 .2 -.7 .07 -.84 -.22 Q -.6 -.35 -.37 -.23 M 0 0 C .42 .2 .7 .07 .84 -.22 Q .6 -.35 .37 -.23",
    ),
  );
  ctx.restore();
  text(content.signatureName, [fx, fy, fw, fh * 0.32], 0.047, 600, "center");
  text(content.signatureRole, [fx, fy + fh * 0.37, fw, fh * 0.6], 0.029, 400, "center");
}
