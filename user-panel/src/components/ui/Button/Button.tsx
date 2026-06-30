import React, { type ButtonHTMLAttributes, forwardRef, memo } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.scss';
import Icon from '@components/ui/Icon/Icon';


type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';


interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: string;
  rightIcon?: string;
  isLoading?: boolean;
  className?: string;
  children?: React.ReactNode;
}


type ButtonElementProps = BaseButtonProps & ButtonHTMLAttributes<HTMLButtonElement> & {
  as?: 'button';
  to?: never;
};


type LinkElementProps = BaseButtonProps & LinkProps & {
  as: 'link';
};

type ButtonProps = ButtonElementProps | LinkElementProps;

const Button = memo(forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>((props, ref) => {
  const {
    variant = 'primary',
    size = 'md',
    leftIcon,
    rightIcon,
    isLoading,
    className = '',
    children,
    as = 'button',
    type = 'button',
    ...rest
  } = props;

  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    className,
  ].filter(Boolean).join(' ');

  const content = (
    <>
      {isLoading && (
        <span 
          className={`${styles.spinner} ${size === 'sm' ? styles.sm : ''}`} 
          aria-hidden="true" 
        />
      )}
      {!isLoading && leftIcon && <Icon name={leftIcon} size={size === 'sm' ? 14 : 18} />}
      {!isLoading && children}
      {!isLoading && rightIcon && <Icon name={rightIcon} size={size === 'sm' ? 14 : 18} />}
    </>
  );

  if (as === 'link' && 'to' in rest) {
    return (
      <Link 
        {...(rest as LinkProps)} 
        className={classes} 
        ref={ref as React.Ref<HTMLAnchorElement>}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      type={type as ButtonHTMLAttributes<HTMLButtonElement>['type']}
      className={classes}
      disabled={(props as ButtonHTMLAttributes<HTMLButtonElement>).disabled || isLoading}
      aria-busy={isLoading}
      aria-disabled={isLoading || (props as ButtonHTMLAttributes<HTMLButtonElement>).disabled}
      ref={ref as React.Ref<HTMLButtonElement>}
    >
      {content}
    </button>
  );
}));

Button.displayName = 'Button';

export default Button;
