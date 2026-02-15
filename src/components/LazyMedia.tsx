import { useState, useEffect, useRef, type ImgHTMLAttributes } from 'react';

interface LazyImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt: string;
    webpSrc?: string;
    className?: string;
    placeholderClassName?: string;
}

export const LazyImage = ({
    src,
    alt,
    webpSrc,
    className = '',
    placeholderClassName = '',
    ...props
}: LazyImageProps) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.disconnect();
                    }
                });
            },
            {
                rootMargin: '50px',
            }
        );

        if (imgRef.current) {
            observer.observe(imgRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <picture>
            {webpSrc && isInView && (
                <source srcSet={webpSrc} type="image/webp" />
            )}
            <img
                ref={imgRef}
                src={isInView ? src : undefined}
                alt={alt}
                className={`${className} ${!isLoaded ? placeholderClassName : ''}`}
                onLoad={() => setIsLoaded(true)}
                loading="lazy"
                decoding="async"
                {...props}
            />
        </picture>
    );
};

interface LazyVideoProps {
    src: string;
    className?: string;
    poster?: string;
    [key: string]: any;
}

export const LazyVideo = ({ src, className = '', poster, ...props }: LazyVideoProps) => {
    const [isInView, setIsInView] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.disconnect();
                    }
                });
            },
            {
                rootMargin: '100px',
            }
        );

        if (videoRef.current) {
            observer.observe(videoRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, []);

    const getVideoType = (url: string) => {
        const ext = url.split('.').pop()?.toLowerCase();
        if (ext === 'webm') return 'video/webm';
        if (ext === 'ogg') return 'video/ogg';
        return 'video/mp4';
    };

    return (
        <video
            ref={videoRef}
            className={className}
            poster={poster}
            {...props}
        >
            {isInView && <source src={src} type={getVideoType(src)} />}
        </video>
    );
};
