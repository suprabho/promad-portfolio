import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: ['var(--font-manrope)'],
  			serif: ['var(--font-playfair)'],
			mono: ['var(--font-space-mono)'],
			// Video & Motion page (/motion) – loaded in app/motion/page.tsx
			'motion-display': ['var(--font-jakarta)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
			'motion-serif': ['var(--font-fraunces)', 'Georgia', 'serif'],
			'motion-mono': ['var(--font-jetbrains-mono)', 'ui-monospace', 'monospace'],
			// Pro Timeline page (/pro-timeline) – loaded in app/pro-timeline/page.tsx
			pt: ['var(--font-instrument-sans)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
  		},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			motion: {
  				yellow: {
  					DEFAULT: '#F6FF00',
  					foreground: '#141412'
  				},
  				ink: 'var(--motion-ink)',
  				paper: 'var(--motion-paper)',
  				ground: 'var(--motion-ground)',
  				foreground: 'var(--motion-foreground)',
  				muted: 'var(--motion-muted)',
  				line: 'var(--motion-line)',
  				surface: 'var(--motion-surface)',
  				'surface-2': 'var(--motion-surface-2)',
  				leaf: {
  					DEFAULT: 'var(--motion-leaf)',
  					soft: 'var(--motion-leaf-soft)'
  				}
  			},
  			// Pro Timeline brand palette; the page is always graphite
  			pt: {
  				lime: '#C8F36B',
  				graphite: '#121619',
  				chalk: '#F3F5EF',
  				sage: '#AAB4AA',
  				surface: '#191E22',
  				raised: '#20262B',
  				line: '#2A3238'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			// Site loader (components/site-loader.tsx): the clip-path follows the
  			// translate so each word rises out of its own baseline, without an
  			// overflow-hidden wrapper that would break baseline alignment.
  			'loader-rise': {
  				from: {
  					transform: 'translateY(100%)',
  					clipPath: 'inset(-0.25em -0.1em 100% -0.1em)'
  				},
  				to: {
  					transform: 'translateY(0)',
  					clipPath: 'inset(-0.25em -0.1em -0.25em -0.1em)'
  				}
  			},
  			// Hides the loader if its script never runs or never finishes
  			'loader-failsafe': {
  				to: {
  					opacity: '0',
  					visibility: 'hidden'
  				}
  			},
  			// Hero poster (components/hero-section.tsx): a CSS copy of the Spline
  			// scene's loop, measured from its frames, for screens that skip the
  			// 3D runtime. The poster is the scene's largest pose.
  			'hero-mark-breathe': {
  				'0%, 100%': {
  					transform: 'none'
  				},
  				'50%': {
  					transform: 'rotate(6deg) scale(0.725)'
  				}
  			},
  			// Projects page company tabs (components/company-project-tabs.tsx):
  			// fills the active tab's bar; its animationend advances to the next tab.
  			'tab-progress': {
  				from: {
  					transform: 'scaleX(0)'
  				},
  				to: {
  					transform: 'scaleX(1)'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'loader-rise': 'loader-rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
  			'loader-failsafe': 'loader-failsafe 0.4s ease-out 8s forwards',
  			'hero-mark-breathe': 'hero-mark-breathe 4s ease-in-out infinite',
  			'tab-progress': 'tab-progress var(--tab-duration, 8s) linear forwards'
  		}
  	}
  },
  plugins: [
    require("tailwindcss-animate"),
    // `can-hover:` applies only on devices with a real hover pointer (mouse/trackpad),
    // so hover-revealed UI stays visible on touch screens.
    plugin(({ addVariant }) => {
      addVariant("can-hover", "@media (hover: hover) and (pointer: fine)")
    }),
  ],
};
export default config;
