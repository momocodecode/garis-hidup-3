import { SKIN_TONES, HAIR_COLORS } from '../data/names.js?v=v13';

export function drawPixelAvatar(canvas, charOrNpc, opts = {}) {
  if (!canvas || !charOrNpc) return;
  const ctx = canvas.getContext('2d');
  const W = 48;
  const H = 48;
  canvas.width = W;
  canvas.height = H;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);

  // Pet sprite shortcut
  if (charOrNpc.group === 'pets' || charOrNpc.petSpecies) {
    drawPetSprite(ctx, charOrNpc.petSpecies || 'Kucing Kampung');
    return;
  }

  const av = charOrNpc.avatar || {};
  const age = charOrNpc.age ?? 20;
  const gender = charOrNpc.gender || 'L';
  const skin = SKIN_TONES.find((s) => s.id === av.skin) || SKIN_TONES[2];
  const isElder = age >= 58;
  const isBaby = age < 3;
  const isChild = age >= 3 && age < 12;
  const hairObj = isElder
    ? { c: '#C7CFD9', hi: '#E6ECF4' }
    : (HAIR_COLORS.find((h) => h.id === av.hairColor) || HAIR_COLORS[0]);

  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // Subtle dark radial vignette backdrop inside frame
  if (!opts.transparent) {
    px(0, 0, W, H, '#0F182B');
    px(2, 2, W - 4, H - 4, '#142038');
  }

  // Outfit color based on life phase / edu / career
  let shirt = '#2C6A9E';
  let shirtShade = '#1D4970';
  let collar = '#E9F1FA';
  let tie = null;
  if (isBaby) {
    shirt = '#F5E7D0'; shirtShade = '#DEC9A6'; collar = '#92D8E8';
  } else if (opts.eduLevel === 'SD/MI') {
    shirt = '#F2F6FA'; shirtShade = '#D4DFE8'; collar = '#FFFFFF'; tie = '#C8343E';
  } else if (opts.eduLevel === 'SMP/MTs') {
    shirt = '#F2F6FA'; shirtShade = '#D4DFE8'; collar = '#FFFFFF'; tie = '#2658A6';
  } else if (opts.eduLevel === 'SMA/MA' || opts.eduLevel === 'SMK') {
    shirt = '#F2F6FA'; shirtShade = '#D4DFE8'; collar = '#FFFFFF'; tie = '#7B8798';
  } else if (opts.eduLevel === 'S1' || opts.eduLevel === 'Kedinasan') {
    shirt = '#1E3C72'; shirtShade = '#14294F'; collar = '#F4F7FB';
  } else if (opts.isAsn) {
    shirt = '#9E8558'; shirtShade = '#7A643F'; collar = '#B89D6C';
  } else if (opts.jobCat === 'harian' && opts.jobId === 'ojol') {
    shirt = '#1DA85B'; shirtShade = '#12783F'; collar = '#11161C';
  } else if (age >= 24) {
    // Batik Nusantara tone
    shirt = '#6E462A'; shirtShade = '#4E301B'; collar = '#C99648';
  }

  // Shoulders & Torso
  const sy = isBaby ? 33 : 34;
  px(10, sy, 28, 14, shirt);
  px(10, sy + 4, 4, 10, shirtShade);
  px(34, sy + 4, 4, 10, shirtShade);
  px(12, sy, 24, 2, shirtShade);
  if (isBaby) {
    // Swaddle wrap lines
    px(12, sy + 3, 24, 2, '#E6D4B8');
    px(16, sy + 7, 16, 2, '#E6D4B8');
  } else {
    // Collar & tie/batik accents
    px(19, sy, 10, 4, collar);
    if (tie) px(23, sy + 3, 2, 10, tie);
    if (!tie && age >= 24 && !opts.isAsn && !opts.eduLevel) {
      // Batik gold dots
      for (let bx = 14; bx <= 32; bx += 6) {
        px(bx, sy + 6, 2, 2, '#C99648');
        px(bx + 2, sy + 10, 2, 2, '#A87932');
      }
    }
  }

  // Neck
  px(20, 30, 8, 5, skin.shade);
  px(21, 30, 6, 4, skin.base);

  // Back hair for long styles (if no hijab)
  if (av.headgear !== 'hijab' && !isBaby && (av.hairStyle === 'panjang' || av.hairStyle === 'ikal')) {
    px(11, 14, 26, 21, hairObj.c);
    px(12, 16, 3, 17, hairObj.hi);
  }

  // Head shape
  const hy = isBaby ? 13 : 11;
  const hh = isBaby ? 19 : 20;
  // Ears
  px(12, hy + 8, 3, 5, skin.shade);
  px(33, hy + 8, 3, 5, skin.shade);
  // Face base
  px(14, hy, 20, hh, skin.base);
  px(15, hy - 1, 18, 2, skin.base);
  px(16, hy + hh - 1, 16, 2, skin.base);
  // Pixel shading & cheek glow
  px(14, hy + 2, 2, hh - 4, skin.shade);
  px(32, hy + 2, 2, hh - 4, skin.shade);
  px(16, hy + hh - 2, 16, 2, skin.shade);
  px(16, hy + 2, 6, 2, skin.hi);
  // Subtle blush for baby/child
  if (isBaby || isChild) {
    px(16, hy + 12, 3, 2, '#E99497');
    px(29, hy + 12, 3, 2, '#E99497');
  }

  // Eyes (Hi-Bit expressive 3x3 with white catchlight)
  const ey = hy + 9;
  px(17, ey - 2, 5, 1, hairObj.c); // left brow
  px(26, ey - 2, 5, 1, hairObj.c); // right brow
  px(18, ey, 3, 3, '#18141E');
  px(27, ey, 3, 3, '#18141E');
  px(18, ey, 1, 1, '#FFFFFF');
  px(27, ey, 1, 1, '#FFFFFF');

  // Nose & Mouth
  px(23, ey + 3, 2, 2, skin.shade);
  const happy = (charOrNpc.stats?.kebahagiaan ?? charOrNpc.closeness ?? 70) >= 35;
  if (happy) {
    px(21, ey + 6, 6, 1, '#8D4949');
    px(22, ey + 7, 4, 1, isBaby ? '#E07078' : '#A95A5A');
  } else {
    px(21, ey + 7, 6, 1, '#7A4242');
  }

  // Mole & Elderly wrinkles
  if (av.mole) px(29, ey + 5, 1, 1, '#4A2C22');
  if (isElder) {
    px(17, hy + 4, 14, 1, skin.shade);
    px(16, ey + 4, 2, 1, skin.shade);
    px(30, ey + 4, 2, 1, skin.shade);
  }
  if (gender === 'L' && (age >= 24 && (av.facialHair || isElder))) {
    px(20, ey + 5, 8, 1, hairObj.c);
    px(19, ey + 6, 2, 1, hairObj.c);
    px(27, ey + 6, 2, 1, hairObj.c);
  }

  // Hair or Headgear
  if (av.headgear === 'hijab' && !isBaby) {
    const hj = opts.eduLevel && opts.eduLevel.includes('S') ? '#EEF4FA' : '#2C5C78';
    const hjShade = opts.eduLevel && opts.eduLevel.includes('S') ? '#CFDCE8' : '#1E4156';
    px(11, hy - 3, 26, 7, hj);
    px(11, hy + 2, 4, 21, hj);
    px(33, hy + 2, 4, 21, hj);
    px(12, hy + 19, 24, 7, hj);
    px(13, hy + 24, 22, 3, hjShade);
    px(15, hy - 1, 18, 2, hjShade);
  } else {
    if (isBaby) {
      px(20, hy - 2, 8, 3, hairObj.c);
      px(22, hy - 3, 4, 2, hairObj.hi);
    } else {
      px(13, hy - 3, 22, 6, hairObj.c);
      px(15, hy - 4, 18, 2, hairObj.c);
      px(16, hy - 2, 10, 2, hairObj.hi);
      px(13, hy + 2, 2, 6, hairObj.c);
      px(33, hy + 2, 2, 6, hairObj.c);
      if (av.hairStyle === 'sanggul') px(20, hy - 7, 8, 4, hairObj.c);
    }
    if (av.headgear === 'peci' && !isBaby) {
      px(14, hy - 6, 20, 7, '#141720');
      px(15, hy - 5, 18, 2, '#2B3144');
    } else if (av.headgear === 'udeng' && !isBaby) {
      px(13, hy - 5, 22, 6, '#F2EFE6');
      px(21, hy - 7, 6, 3, '#D8C796');
    } else if (av.headgear === 'topi' && !isBaby) {
      px(13, hy - 5, 22, 5, '#1D6B8C');
      px(12, hy - 1, 26, 2, '#134961');
    }
  }

  // Glasses
  if (av.glasses) {
    ctx.strokeStyle = '#181E2B';
    ctx.lineWidth = 1;
    ctx.strokeRect(16.5, ey - 1.5, 6, 5);
    ctx.strokeRect(25.5, ey - 1.5, 6, 5);
    px(22, ey + 1, 4, 1, '#181E2B');
  }
}

function drawPetSprite(ctx, species) {
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  px(0, 0, 48, 48, '#101B2E');
  if (species.toLowerCase().includes('burung')) {
    px(16, 18, 16, 14, '#E8C547');
    px(18, 14, 12, 8, '#F5DC73');
    px(30, 17, 5, 3, '#E87A35');
    px(26, 16, 2, 2, '#111');
    px(14, 24, 8, 6, '#C49F2D');
  } else if (species.toLowerCase().includes('ikan')) {
    px(16, 20, 18, 10, '#00C9E6');
    px(10, 17, 8, 16, '#A64D5D');
    px(29, 22, 2, 2, '#111');
  } else {
    // Cute cat
    px(14, 18, 20, 16, '#E29E56');
    px(14, 13, 5, 6, '#C9823C');
    px(29, 13, 5, 6, '#C9823C');
    px(16, 28, 16, 10, '#F5DEC0');
    px(18, 22, 3, 3, '#1A1A22');
    px(27, 22, 3, 3, '#1A1A22');
    px(18, 22, 1, 1, '#FFF');
    px(27, 22, 1, 1, '#FFF');
    px(23, 26, 2, 2, '#E07A85');
  }
}
