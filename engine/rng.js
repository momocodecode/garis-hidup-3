export function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export class SeededRNG {
  constructor(seed) {
    this.state = (Number(seed) >>> 0) || 123456789;
  }
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  pick(arr) {
    if (!arr || !arr.length) return null;
    return arr[Math.floor(this.next() * arr.length)];
  }
  chance(prob) {
    return this.next() < prob;
  }
}

export function getRng(state) {
  const r = new SeededRNG(state.rngState);
  return {
    int: (a, b) => { const v = r.int(a, b); state.rngState = r.state; return v; },
    pick: (arr) => { const v = r.pick(arr); state.rngState = r.state; return v; },
    chance: (p) => { const v = r.chance(p); state.rngState = r.state; return v; },
    next: () => { const v = r.next(); state.rngState = r.state; return v; }
  };
}
