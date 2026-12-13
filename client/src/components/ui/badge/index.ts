import { cva, type VariantProps } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-1 text-[0.6875rem] font-bold tracking-[0.12em] uppercase',
  {
    variants: {
      variant: {
        default: 'border-primary/25 bg-primary/12 text-primary',
        secondary: 'border-border bg-secondary text-secondary-foreground',
        outline: 'border-border bg-transparent text-muted-foreground',
        low: 'border-violet-400/25 bg-violet-400/10 text-violet-300',
        medium: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
        high: 'border-orange-400/25 bg-orange-400/10 text-orange-300',
        critical: 'border-rose-400/25 bg-rose-400/10 text-rose-300',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

type BadgeVariants = VariantProps<typeof badgeVariants>
export type BadgeVariant = NonNullable<BadgeVariants['variant']>
