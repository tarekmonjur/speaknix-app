export * from './ProgressBar';
export * from './ProgressTimer';

export function formatSeconds(totalSeconds: number) {
  let minutes = Math.floor(totalSeconds / 60);
  let seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${Math.ceil(seconds)}`;
}
