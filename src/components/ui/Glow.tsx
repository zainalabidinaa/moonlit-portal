import { BorderBeam, type BorderBeamProps } from 'border-beam';

/**
 * The libraries.dev border beam with Axis defaults. Used sparingly, on the one
 * action or element per screen that should catch the eye.
 */
export function Glow({ children, size = 'sm', ...rest }: BorderBeamProps) {
  return (
    <BorderBeam size={size} theme="dark" strength={0.85} {...rest}>
      {children}
    </BorderBeam>
  );
}
