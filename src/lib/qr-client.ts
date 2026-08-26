import QRCode from "qrcode";

export type QrStyle = {
  fgColor: string;
  bgColor: string;
  logoUrl?: string | null;
};

const EC_LEVEL = "H"; // high error correction so the logo never breaks scanning

/** Draw a QR code onto a canvas, compositing the logo in the center if provided. */
export async function renderQrToCanvas(
  text: string,
  style: QrStyle,
  size: number,
  canvas: HTMLCanvasElement
) {
  const dataUrl = await QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    errorCorrectionLevel: EC_LEVEL,
    color: { dark: style.fgColor, light: style.bgColor },
  });

  const qrImg = await loadImage(dataUrl);
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(qrImg, 0, 0, size, size);

  if (style.logoUrl) {
    const logo = await loadImage(style.logoUrl);
    const logoSize = Math.round(size * 0.22);
    const pos = (size - logoSize) / 2;
    const pad = Math.round(size * 0.015);
    // White-ish plate behind the logo keeps contrast high.
    ctx.fillStyle = style.bgColor;
    ctx.beginPath();
    ctx.roundRect(pos - pad, pos - pad, logoSize + pad * 2, logoSize + pad * 2, pad);
    ctx.fill();
    ctx.drawImage(logo, pos, pos, logoSize, logoSize);
  }
}

/** Build a standalone SVG string of the QR code, embedding the logo if provided. */
export async function buildQrSvg(text: string, style: QrStyle): Promise<string> {
  let svg = await QRCode.toString(text, {
    type: "svg",
    margin: 2,
    errorCorrectionLevel: EC_LEVEL,
    color: { dark: style.fgColor, light: style.bgColor },
  });

  if (style.logoUrl) {
    // Extract the viewBox to position the logo proportionally.
    const vbMatch = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    const w = vbMatch ? parseFloat(vbMatch[1]) : 100;
    const h = vbMatch ? parseFloat(vbMatch[2]) : w;
    const logoW = w * 0.22;
    const x = (w - logoW) / 2;
    const y = (h - logoW) / 2;
    const plate =
      `<rect x="${x - 1}" y="${y - 1}" width="${logoW + 2}" height="${logoW + 2}" ` +
      `rx="2" fill="${style.bgColor}"/>`;
    const img =
      `<image x="${x}" y="${y}" width="${logoW}" height="${logoW}" ` +
      `preserveAspectRatio="xMidYMid meet" href="${style.logoUrl}"/>`;
    svg = svg.replace(/<\/svg>/, `${plate}${img}</svg>`);
  }
  return svg;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
