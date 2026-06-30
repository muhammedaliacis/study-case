import { useState, useRef, useEffect, memo, type ImgHTMLAttributes } from 'react';
import styles from './Image.module.scss';

interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  placeholder?: string;
  blurOnLoad?: boolean;
  threshold?: number;
  rootMargin?: string;
  fallbackSrc?: string;
  aspectRatio?: string;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
}

const Image = memo(function Image({
  src,
  alt = '',
  placeholder,
  blurOnLoad = true,
  threshold = 0.1,
  rootMargin = '50px',
  fallbackSrc,
  aspectRatio,
  objectFit = 'cover',
  className,
  style,
  onLoad,
  onError,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: ImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(() => 
    typeof window !== 'undefined' && !('IntersectionObserver' in window)
  );
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = imgRef.current;
    if (!element || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(element);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setIsLoaded(true);
    onLoad?.(e);
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setHasError(true);
    if (fallbackSrc && imgRef.current) {
      imgRef.current.src = fallbackSrc;
    }
    onError?.(e);
  };

  const imageSrc = hasError && fallbackSrc ? fallbackSrc : (isInView ? src : placeholder);

  const containerStyle: React.CSSProperties = {
    ...style,
    ...(aspectRatio && { aspectRatio }),
  };

  const imgStyle: React.CSSProperties = {
    objectFit,
  };

  const containerClassName = [
    styles.imageContainer,
    className,
    blurOnLoad && !isLoaded && styles.blur,
    isLoaded && styles.loaded,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClassName} style={containerStyle}>
      {placeholder && !isLoaded && (
        // eslint-disable-next-line no-restricted-syntax
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className={styles.placeholder}
          style={imgStyle}
        />
      )}
      {/* eslint-disable-next-line no-restricted-syntax */}
      <img
        ref={imgRef}
        src={imageSrc}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={handleLoad}
        onError={handleError}
        className={styles.image}
        style={imgStyle}
        {...(loading === 'eager' && { fetchPriority: 'high' }) }
        {...(loading === 'lazy' && { fetchPriority: 'low' }) }
        {...rest}
      />
    </div>
  );
});

export default Image;
