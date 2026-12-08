export interface QrMatrix {
  version: number;
  size: number;
  modules: boolean[][];
}

interface VersionSpec {
  version: number;
  totalCodewords: number;
  g1Blocks: number;
  g1Data: number;
  g2Blocks: number;
  g2Data: number;
  ecPerBlock: number;
  alignmentCoords: number[];
  remainderBits: number;
}

// ISO/IEC 18004 Versions 1–10, Error Correction Level M (supports up to 213 UTF-8 bytes)
const VERSION_SPECS_M: readonly VersionSpec[] = [
  { version: 1, totalCodewords: 26, g1Blocks: 1, g1Data: 16, g2Blocks: 0, g2Data: 0, ecPerBlock: 10, alignmentCoords: [], remainderBits: 0 },
  { version: 2, totalCodewords: 44, g1Blocks: 1, g1Data: 28, g2Blocks: 0, g2Data: 0, ecPerBlock: 16, alignmentCoords: [6, 18], remainderBits: 7 },
  { version: 3, totalCodewords: 70, g1Blocks: 1, g1Data: 44, g2Blocks: 0, g2Data: 0, ecPerBlock: 26, alignmentCoords: [6, 22], remainderBits: 7 },
  { version: 4, totalCodewords: 100, g1Blocks: 2, g1Data: 32, g2Blocks: 0, g2Data: 0, ecPerBlock: 18, alignmentCoords: [6, 26], remainderBits: 7 },
  { version: 5, totalCodewords: 134, g1Blocks: 2, g1Data: 43, g2Blocks: 0, g2Data: 0, ecPerBlock: 24, alignmentCoords: [6, 30], remainderBits: 7 },
  { version: 6, totalCodewords: 172, g1Blocks: 4, g1Data: 27, g2Blocks: 0, g2Data: 0, ecPerBlock: 16, alignmentCoords: [6, 34], remainderBits: 7 },
  { version: 7, totalCodewords: 196, g1Blocks: 4, g1Data: 31, g2Blocks: 0, g2Data: 0, ecPerBlock: 18, alignmentCoords: [6, 22, 38], remainderBits: 0 },
  { version: 8, totalCodewords: 242, g1Blocks: 2, g1Data: 38, g2Blocks: 2, g2Data: 39, ecPerBlock: 22, alignmentCoords: [6, 24, 42], remainderBits: 0 },
  { version: 9, totalCodewords: 292, g1Blocks: 3, g1Data: 36, g2Blocks: 2, g2Data: 37, ecPerBlock: 22, alignmentCoords: [6, 26, 46], remainderBits: 0 },
  { version: 10, totalCodewords: 346, g1Blocks: 4, g1Data: 43, g2Blocks: 1, g2Data: 44, ecPerBlock: 26, alignmentCoords: [6, 28, 50], remainderBits: 0 },
];

// GF(256) with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly: Uint8Array = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const work = new Uint8Array(data.length + ecCount);
  work.set(data, 0);

  for (let i = 0; i < data.length; i += 1) {
    const factor = work[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j += 1) {
      work[i + j] ^= gfMul(gen[j], factor);
    }
  }

  return work.slice(data.length);
}

function appendBits(target: number[], value: number, bitCount: number): void {
  for (let i = bitCount - 1; i >= 0; i -= 1) {
    target.push((value >>> i) & 1);
  }
}

function selectSpec(byteLength: number): VersionSpec {
  for (const spec of VERSION_SPECS_M) {
    const totalDataCodewords = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
    const countBits = spec.version <= 9 ? 8 : 16;
    const headerBits = 4 + countBits;
    const availablePayloadBytes = Math.floor((totalDataCodewords * 8 - headerBits) / 8);
    if (byteLength <= availablePayloadBytes) {
      return spec;
    }
  }
  throw new Error('QR payload exceeds supported URL length');
}

function buildFinalBitStream(bytes: Uint8Array, spec: VersionSpec): number[] {
  const totalDataCodewords = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
  const bits: number[] = [];

  // Mode indicator 0100 (Byte)
  appendBits(bits, 0b0100, 4);
  appendBits(bits, bytes.length, spec.version <= 9 ? 8 : 16);
  for (const b of bytes) {
    appendBits(bits, b, 8);
  }

  const maxBits = totalDataCodewords * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  appendBits(bits, 0, terminatorLen);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const dataBytes = new Uint8Array(totalDataCodewords);
  let idx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) {
      val = (val << 1) | bits[i + j];
    }
    dataBytes[idx++] = val;
  }

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (idx < totalDataCodewords) {
    dataBytes[idx++] = padBytes[padIdx % 2];
    padIdx += 1;
  }

  // Split into blocks and compute RS EC
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let b = 0; b < spec.g1Blocks; b += 1) {
    const block = dataBytes.slice(offset, offset + spec.g1Data);
    offset += spec.g1Data;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, spec.ecPerBlock));
  }
  for (let b = 0; b < spec.g2Blocks; b += 1) {
    const block = dataBytes.slice(offset, offset + spec.g2Data);
    offset += spec.g2Data;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, spec.ecPerBlock));
  }

  // Interleave codewords
  const interleaved: number[] = [];
  const maxDataLen = Math.max(spec.g1Data, spec.g2Data);
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) interleaved.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (const block of ecBlocks) {
      interleaved.push(block[i]);
    }
  }

  const outBits: number[] = [];
  for (const byte of interleaved) {
    appendBits(outBits, byte, 8);
  }
  appendBits(outBits, 0, spec.remainderBits);
  return outBits;
}

function drawFinderWithSeparator(
  modules: boolean[][],
  isFunction: boolean[][],
  startRow: number,
  startCol: number
): void {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = startRow + dr;
      const c = startCol + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const isDark =
        dr >= 0 &&
        dr <= 6 &&
        dc >= 0 &&
        dc <= 6 &&
        (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      modules[r][c] = isDark;
      isFunction[r][c] = true;
    }
  }
}

function drawAlignmentPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  centerR: number,
  centerC: number
): void {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const r = centerR + dr;
      const c = centerC + dc;
      const maxAbs = Math.max(Math.abs(dr), Math.abs(dc));
      modules[r][c] = maxAbs === 2 || maxAbs === 0;
      isFunction[r][c] = true;
    }
  }
}

function computeFormatBits(maskIndex: number): number {
  // Error correction level M = 00
  const data = (0b00 << 3) | (maskIndex & 0b111);
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let i = 17; i >= 12; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= 0x1f25 << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function applyFormatAndVersion(
  modules: boolean[][],
  isFunction: boolean[][],
  version: number,
  maskIndex: number
): void {
  const size = modules.length;
  const formatBits = computeFormatBits(maskIndex);

  for (let i = 0; i < 15; i += 1) {
    const bit = ((formatBits >>> i) & 1) === 1;
    // Vertical strip near top-left + bottom-left
    if (i < 6) {
      modules[i][8] = bit;
      isFunction[i][8] = true;
    } else if (i < 8) {
      modules[i + 1][8] = bit;
      isFunction[i + 1][8] = true;
    } else {
      modules[size - 15 + i][8] = bit;
      isFunction[size - 15 + i][8] = true;
    }

    // Horizontal strip near top-left + top-right
    if (i < 8) {
      modules[8][size - i - 1] = bit;
      isFunction[8][size - i - 1] = true;
    } else if (i < 9) {
      modules[8][15 - i] = bit;
      isFunction[8][15 - i] = true;
    } else {
      modules[8][14 - i] = bit;
      isFunction[8][14 - i] = true;
    }
  }

  // Mandatory dark module
  modules[4 * version + 9][8] = true;
  isFunction[4 * version + 9][8] = true;

  if (version >= 7) {
    const versionBits = computeVersionBits(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((versionBits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = (i % 3) + size - 11;
      modules[a][b] = bit;
      isFunction[a][b] = true;
      modules[b][a] = bit;
      isFunction[b][a] = true;
    }
  }
}

function shouldFlipMask(maskIndex: number, r: number, c: number): boolean {
  switch (maskIndex) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function scorePenalty(modules: boolean[][]): number {
  const size = modules.length;
  let penalty = 0;

  // N1: 5+ consecutive same-color modules in row or column
  for (let r = 0; r < size; r += 1) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c += 1) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // N2: 2x2 blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r][c];
      if (modules[r][c + 1] === v && modules[r + 1][c] === v && modules[r + 1][c + 1] === v) {
        penalty += 3;
      }
    }
  }

  // N4: dark ratio balance
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(percent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Generates an ISO/IEC 18004 QR Code matrix (Byte mode, Error Correction Level M)
 * for any URL up to 213 UTF-8 bytes without external dependencies.
 */
export function generateQrMatrix(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text);
  const spec = selectSpec(bytes.length);
  const size = spec.version * 4 + 17;

  const baseModules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  // Reserve format/version cells before data zig-zag
  applyFormatAndVersion(baseModules, isFunction, spec.version, 0);

  // Finder patterns (TL, TR, BL)
  drawFinderWithSeparator(baseModules, isFunction, 0, 0);
  drawFinderWithSeparator(baseModules, isFunction, 0, size - 7);
  drawFinderWithSeparator(baseModules, isFunction, size - 7, 0);

  // Alignment patterns
  const coords = spec.alignmentCoords;
  for (let i = 0; i < coords.length; i += 1) {
    for (let j = 0; j < coords.length; j += 1) {
      const r = coords[i];
      const c = coords[j];
      if (
        (r <= 8 && c <= 8) ||
        (r <= 8 && c >= size - 8) ||
        (r >= size - 8 && c <= 8)
      ) {
        continue;
      }
      drawAlignmentPattern(baseModules, isFunction, r, c);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const bit = i % 2 === 0;
    baseModules[6][i] = bit;
    isFunction[6][i] = true;
    baseModules[i][6] = bit;
    isFunction[i][6] = true;
  }

  // Place data bits in upward/downward 2-column zig-zag
  const bitStream = buildFinalBitStream(bytes, spec);
  let bitIdx = 0;
  let upward = true;
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (const c of [rightCol, rightCol - 1]) {
        if (!isFunction[r][c] && bitIdx < bitStream.length) {
          baseModules[r][c] = bitStream[bitIdx] === 1;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  // Choose lowest-penalty mask
  let bestMask = 0;
  let bestScore = Infinity;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = baseModules.map((row, r) =>
      row.map((val, c) => (isFunction[r][c] ? val : shouldFlipMask(mask, r, c) ? !val : val))
    );
    applyFormatAndVersion(candidate, isFunction, spec.version, mask);
    const score = scorePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  // Final format check on winning mask
  applyFormatAndVersion(bestModules, isFunction, spec.version, bestMask);

  return {
    version: spec.version,
    size,
    modules: bestModules,
  };
}
