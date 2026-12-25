declare module 'vanta/dist/vanta.net.min' {
  type Effect = {
    points?: { r: number }[];
    onMouseMove: (x: number, y: number) => void;
    destroy: () => void;
  };
  export default function NET(options: Record<string, unknown>): Effect;
}

declare module 'lottie-web/build/player/lottie_light' {
  import lottie from 'lottie-web';
  export default lottie;
}
