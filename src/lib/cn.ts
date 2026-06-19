import clsx from 'clsx'
import type { ClassValue } from 'clsx'

/** Helper para compor classes Tailwind condicionalmente. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}
