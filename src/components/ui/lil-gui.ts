import GUI from 'lil-gui';

type Direction = 'top' | 'bottom' | 'left' | 'right';
type DirectionConfig = {
  grad: string;
  posStart: string;
  posEnd: string;
  sizeAxis: 'v' | 'h';
};

export const lilGui = () => {
  const DIRECTIONS: Record<Direction, DirectionConfig> = {
    top: { grad: 'to top', posStart: 'center top', posEnd: 'center bottom', sizeAxis: 'v' },
    bottom: { grad: 'to bottom', posStart: 'center bottom', posEnd: 'center top', sizeAxis: 'v' },
    left: { grad: 'to left', posStart: 'left center', posEnd: 'right center', sizeAxis: 'h' },
    right: { grad: 'to right', posStart: 'right center', posEnd: 'left center', sizeAxis: 'h' },
  };

  const EASING_PRESETS: Record<string, [number, number, number, number]> = {
    'cubic-bezier(0, 0.4, 0.48, 1)': [0, 0.4, 0.48, 1],
    ease: [0.25, 0.1, 0.25, 1],
    'ease-in': [0.42, 0, 1, 1],
    'ease-out': [0, 0, 0.58, 1],
    'ease-in-out': [0.42, 0, 0.58, 1],
    linear: [0, 0, 1, 1],
    custom: [0, 0.4, 0.48, 1],
  };

  const img = document.querySelector<HTMLImageElement>('img[data-fade="mask"]');
  if (!img) throw new Error('mask image not found');

  const styleEl = document.createElement('style');
  styleEl.id = 'mask-anim-dynamic';
  document.head.appendChild(styleEl);

  const params = {
    direction: 'top' as Direction,
    duration: 1.8,
    easingPreset: 'cubic-bezier(0, 0.4, 0.48, 1)',
    bezierX1: 0,
    bezierY1: 0.4,
    bezierX2: 0.48,
    bezierY2: 1,
    stop1: 30,
    stop2: 70,
    sizeStart: 200,
    sizeEnd: 500,
    opacityStop: 20,
    replay: () => apply(true),
  };

  const codeEl = document.querySelector<HTMLElement>('[data-code="css"]');

  function buildExportCss(): string {
    const dir = DIRECTIONS[params.direction];
    const sizeStartCSS =
      dir.sizeAxis === 'v' ? `100% ${params.sizeStart}%` : `${params.sizeStart}% 100%`;
    const sizeEndCSS = dir.sizeAxis === 'v' ? `100% ${params.sizeEnd}%` : `${params.sizeEnd}% 100%`;
    const bezier = `cubic-bezier(${params.bezierX1}, ${params.bezierY1}, ${params.bezierX2}, ${params.bezierY2})`;
    const opacityStop = Math.min(99, Math.max(1, params.opacityStop));

    return `img[data-fade='mask'] {
  mask-image: linear-gradient(
    ${dir.grad},
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) ${params.stop1}%,
    rgba(0, 0, 0, 0) ${params.stop2}%,
    rgba(0, 0, 0, 0) 100%
  );
  mask-position: ${dir.posStart};
  mask-repeat: no-repeat;
  mask-size: ${sizeStartCSS};
  opacity: 0;
}

img[data-fade='mask'].on {
  animation: ${params.duration}s mask-animation ${bezier} 0s forwards;
}

@keyframes mask-animation {
  0%   { mask-position: ${dir.posStart}; mask-size: ${sizeStartCSS}; opacity: 0; }
  ${opacityStop}% { opacity: 1; }
  100% { mask-position: ${dir.posEnd};   mask-size: ${sizeEndCSS};   opacity: 1; }
}`;
  }

  function apply(forceReplay: boolean) {
    const dir = DIRECTIONS[params.direction];
    const sizeStartCSS =
      dir.sizeAxis === 'v' ? `100% ${params.sizeStart}%` : `${params.sizeStart}% 100%`;
    const sizeEndCSS = dir.sizeAxis === 'v' ? `100% ${params.sizeEnd}%` : `${params.sizeEnd}% 100%`;

    img!.style.setProperty('--mask-gradient-dir', dir.grad);
    img!.style.setProperty('--mask-stop-1', `${params.stop1}%`);
    img!.style.setProperty('--mask-stop-2', `${params.stop2}%`);
    img!.style.setProperty('mask-position', dir.posStart);
    img!.style.setProperty('mask-size', sizeStartCSS);

    const bezier = `cubic-bezier(${params.bezierX1}, ${params.bezierY1}, ${params.bezierX2}, ${params.bezierY2})`;
    const opacityStop = Math.min(99, Math.max(1, params.opacityStop));

    styleEl.textContent = `
      img[data-fade='mask'].on {
        animation: ${params.duration}s mask-animation ${bezier} 0s forwards;
      }
      @keyframes mask-animation {
        0%   { mask-position: ${dir.posStart}; mask-size: ${sizeStartCSS}; opacity: 0; }
        ${opacityStop}% { opacity: 1; }
        100% { mask-position: ${dir.posEnd};   mask-size: ${sizeEndCSS};   opacity: 1; }
      }
    `;

    if (codeEl) codeEl.textContent = buildExportCss();

    if (forceReplay) {
      img!.classList.remove('on');
      void img!.offsetWidth;
      img!.classList.add('on');
    }
  }

  const mount = document.querySelector<HTMLElement>('[data-lil-gui-mount]');
  const gui = new GUI({ title: 'Mask Animation', container: mount ?? undefined });

  gui
    .add(params, 'direction', Object.keys(DIRECTIONS))
    .name('方向')
    .onChange(() => apply(true));
  gui
    .add(params, 'duration', 0.1, 5, 0.1)
    .name('スピード (秒)')
    .onChange(() => apply(true));

  const fEase = gui.addFolder('Easing');
  fEase
    .add(params, 'easingPreset', Object.keys(EASING_PRESETS))
    .name('プリセット')
    .onChange(() => {
      if (params.easingPreset !== 'custom') {
        const [x1, y1, x2, y2] = EASING_PRESETS[params.easingPreset];
        params.bezierX1 = x1;
        params.bezierY1 = y1;
        params.bezierX2 = x2;
        params.bezierY2 = y2;
        gui.controllersRecursive().forEach((c) => c.updateDisplay());
      }
      apply(true);
    });
  const onBezierChange = () => {
    params.easingPreset = 'custom';
    gui.controllersRecursive().forEach((c) => c.updateDisplay());
    apply(true);
  };
  fEase.add(params, 'bezierX1', 0, 1, 0.01).name('x1').onChange(onBezierChange);
  fEase.add(params, 'bezierY1', -1, 2, 0.01).name('y1').onChange(onBezierChange);
  fEase.add(params, 'bezierX2', 0, 1, 0.01).name('x2').onChange(onBezierChange);
  fEase.add(params, 'bezierY2', -1, 2, 0.01).name('y2').onChange(onBezierChange);

  const fMask = gui.addFolder('Mask shape');
  fMask
    .add(params, 'stop1', 0, 100, 1)
    .name('境界 stop 1 (%)')
    .onChange(() => apply(true));
  fMask
    .add(params, 'stop2', 0, 100, 1)
    .name('境界 stop 2 (%)')
    .onChange(() => apply(true));
  fMask
    .add(params, 'sizeStart', 100, 1000, 10)
    .name('mask-size 開始 (%)')
    .onChange(() => apply(true));
  fMask
    .add(params, 'sizeEnd', 100, 1000, 10)
    .name('mask-size 終了 (%)')
    .onChange(() => apply(true));

  gui
    .add(params, 'opacityStop', 1, 99, 1)
    .name('opacity 立ち上がり (%)')
    .onChange(() => apply(true));
  gui.add(params, 'replay').name('▶ Replay');

  apply(false);
};
