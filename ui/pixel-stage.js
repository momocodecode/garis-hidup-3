import { drawPixelAvatar } from './pixel-avatar.js?v=v13';
import { drawCanvasPixelIcon } from './pixel-icons.js?v=v13';

const bgCache = {};
let animFrame = 0;
let rafId = null;

function loadBg(bgKey) {
  const key = bgKey || 'rumah_pagi';
  if (bgCache[key]) return bgCache[key];
  const img = new Image();
  img.src = `./assets/backgrounds/${key}.jpg`;
  bgCache[key] = img;
  return img;
}

export function stopStageLoop() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
}

function drawCover(ctx, img, W, H) {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = W / H;
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (ir > cr) {
    sw = img.naturalHeight * cr;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / cr;
    sy = (img.naturalHeight - sh) * 0.62; // favor lower/mid interior framing
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
}

export function mountStage(canvas, state) {
  stopStageLoop();
  if (!canvas || !state) return;
  const ctx = canvas.getContext('2d');
  const rect = canvas.getBoundingClientRect();
  let W = Math.max(320, Math.round(rect.width || 400));
  let H = Math.max(110, Math.round(rect.height || 124));
  canvas.width = W;
  canvas.height = H;

  const p1Canvas = document.createElement('canvas');
  drawPixelAvatar(p1Canvas, state.char, {
    transparent: true,
    eduLevel: ['aktif_sekolah', 'aktif_kuliah'].includes(state.edu.statusAktif) ? state.edu.jenjangAktif : null,
    isAsn: Boolean(state.career.isAsn),
    jobCat: state.career.cat,
    jobId: state.career.jobId
  });

  let p2Canvas = null;
  if (state.stage.partnerId) {
    const npc = state.npcs.find((n) => n.id === state.stage.partnerId);
    if (npc) {
      p2Canvas = document.createElement('canvas');
      drawPixelAvatar(p2Canvas, npc, { transparent: true });
    }
  }

  const bgImg = loadBg(state.stage.bg);
  let lastTick = 0;

  const renderFrame = (ts) => {
    const curRect = canvas.getBoundingClientRect();
    if (curRect.width > 0 && curRect.height > 0) {
      const nextW = Math.max(320, Math.round(curRect.width));
      const nextH = Math.max(110, Math.round(curRect.height));
      if (nextW !== W || nextH !== H) {
        W = nextW;
        H = nextH;
        canvas.width = W;
        canvas.height = H;
      }
    }
    if (ts - lastTick > 240) {
      animFrame = (animFrame + 1) % 8;
      lastTick = ts;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    if (bgImg.complete && bgImg.naturalWidth > 0) {
      drawCover(ctx, bgImg, W, H);
      const grad = ctx.createLinearGradient(0, H * 0.48, 0, H);
      grad.addColorStop(0, 'rgba(8,12,22,0)');
      grad.addColorStop(1, 'rgba(8,12,22,0.62)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, H * 0.48, W, H * 0.52);
    } else {
      ctx.fillStyle = '#111A2E';
      ctx.fillRect(0, 0, W, H);
    }

    const bob = (animFrame % 2 === 0) ? 0 : -2;
    const spSize = Math.min(68, Math.round(H * 0.56));
    const groundY = H - spSize - 6;

    if (p2Canvas) {
      const cx = W / 2;
      ctx.drawImage(p1Canvas, Math.round(cx - spSize - 14), groundY + bob, spSize, spSize);
      ctx.drawImage(p2Canvas, Math.round(cx + 14), groundY - bob, spSize, spSize);
      drawEmotionBubble(ctx, Math.round(cx), Math.max(22, groundY - 6) + bob, state.stage.anim);
    } else {
      const cx = Math.round((W - spSize) / 2);
      ctx.drawImage(p1Canvas, cx, groundY + bob, spSize, spSize);
      if (state.stage.anim && state.stage.anim !== 'idle') {
        drawEmotionBubble(ctx, cx + spSize + 14, Math.max(22, groundY + 4) + bob, state.stage.anim);
      }
    }

    rafId = requestAnimationFrame(renderFrame);
  };

  rafId = requestAnimationFrame(renderFrame);
}

function drawEmotionBubble(ctx, x, y, anim) {
  ctx.fillStyle = 'rgba(38, 34, 28, 0.90)';
  ctx.fillRect(x - 14, y - 13, 28, 24);
  ctx.strokeStyle = '#CFC5B1';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, y - 13, 28, 24);
  drawCanvasPixelIcon(ctx, x, y - 1, anim, 1.5);
}
