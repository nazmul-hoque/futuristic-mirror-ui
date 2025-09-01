import * as React from "react"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "default", children, style, ...props }, ref) => {
    const baseStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '500',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s',
      ...style
    };

    const variantStyles: Record<string, React.CSSProperties> = {
      default: {
        backgroundColor: 'rgba(14, 165, 233, 0.8)',
        color: 'white',
      },
      destructive: {
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        color: 'white',
      },
      outline: {
        backgroundColor: 'transparent',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        color: 'white',
      },
      secondary: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        color: 'white',
      },
      ghost: {
        backgroundColor: 'transparent',
        color: 'white',
      },
      link: {
        backgroundColor: 'transparent',
        textDecoration: 'underline',
        color: 'white',
      }
    };

    const sizeStyles: Record<string, React.CSSProperties> = {
      default: { height: '40px', padding: '0 16px' },
      sm: { height: '36px', padding: '0 12px' },
      lg: { height: '44px', padding: '0 32px' },
      icon: { height: '40px', width: '40px', padding: '0' }
    };

    return (
      <button
        className={`button ${className}`}
        style={{
          ...baseStyle,
          ...variantStyles[variant],
          ...sizeStyles[size]
        }}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
