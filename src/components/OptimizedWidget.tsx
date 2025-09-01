import React, { memo, forwardRef } from 'react';

interface OptimizedWidgetProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
  triggerOnce?: boolean;
}

export const OptimizedWidget = memo(forwardRef<HTMLDivElement, OptimizedWidgetProps>(
  ({ children, className = '', delay = 0 }, ref) => {
    return (
      <div
        ref={ref}
        className={`${className} transition-all duration-600 ease-out opacity-100 translate-y-0`}
        style={{ transitionDelay: `${delay}ms` }}
      >
        {children}
      </div>
    );
  }
));

OptimizedWidget.displayName = 'OptimizedWidget';
