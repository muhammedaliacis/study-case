import React from 'react';
import { icons } from './icons';
import logger from '@utils/logger';

export interface IconProps {
  name: string;
  size?: number;
  color?: string;
  className?: string;
  ariaLabel?: string;
}

const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 24, 
  color = 'currentColor',
  className,
  ariaLabel
}) => {
  const IconComponent = icons[name];

  if (!IconComponent) {
    logger.warn(`Icon "${name}" not found`, 'Icon');
    return null;
  }

  return (
    <IconComponent
      width={size}
      height={size}
      style={{ color }}
      className={className}
      aria-hidden={ariaLabel ? undefined : 'true'}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
    />
  );
};

export default Icon;
