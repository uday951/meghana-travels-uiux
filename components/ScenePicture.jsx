/* <picture> with AVIF → WebP → JPEG, desktop 960/1600 + optional 4:5 phone crop.
   Files come from tools/optimize-images.py (public/assets/img). */
const IMG = '/assets/img';
const SIZES_FRAME = '(max-width: 1400px) 100vw, 1360px';

export function ScenePicture({ name, alt = '', className, sizes = SIZES_FRAME, priority = false, mobile = true, ...rest }) {
  return (
    <picture className={className} {...rest}>
      {mobile && <source media="(max-width: 767px)" type="image/avif" srcSet={`${IMG}/${name}-m-720.avif`} />}
      {mobile && <source media="(max-width: 767px)" type="image/webp" srcSet={`${IMG}/${name}-m-720.webp`} />}
      <source type="image/avif" srcSet={`${IMG}/${name}-960.avif 960w, ${IMG}/${name}-1600.avif 1600w`} sizes={sizes} />
      <source type="image/webp" srcSet={`${IMG}/${name}-960.webp 960w, ${IMG}/${name}-1600.webp 1600w`} sizes={sizes} />
      <img src={`${IMG}/${name}-1600.jpg`} width="1600" height="900" alt={alt} decoding="async"
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
    </picture>
  );
}

/** 4:5 portrait photo (destinations, stories): 480/800 widths */
export function PortraitPicture({ name, alt = '', className, sizes = '(max-width: 767px) 86vw, 380px' }) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={`${IMG}/${name}-480.avif 480w, ${IMG}/${name}-800.avif 800w`} sizes={sizes} />
      <source type="image/webp" srcSet={`${IMG}/${name}-480.webp 480w, ${IMG}/${name}-800.webp 800w`} sizes={sizes} />
      <img src={`${IMG}/${name}-800.jpg`} width="800" height="1000" loading="lazy" decoding="async" alt={alt} />
    </picture>
  );
}

/** Inline placeholder value: dashed amber underline + tooltip naming what is needed */
export function Ph({ children, note = 'Placeholder: replace with confirmed data' }) {
  return <span className="ph" title={note}>{children}</span>;
}

/** Renders a config value that may be a PH(...) placeholder object */
export function Val({ v }) {
  if (v && v.ph) return <Ph note={v.note}>{v.text}</Ph>;
  return <>{(v && v.text) || v || ''}</>;
}
