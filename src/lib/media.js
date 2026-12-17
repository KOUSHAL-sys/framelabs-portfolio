export function getOptimizedImageUrl(url, width = 720) {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  if (width && !url.includes('w_')) {
    if (url.includes('/image/upload/f_auto,q_auto/')) {
      return url.replace('/image/upload/f_auto,q_auto/', `/image/upload/f_auto,q_auto,w_${width}/`);
    }
    return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

export function getVideoPosterUrl(videoUrl, width = 540) {
  if (!videoUrl) return '';
  if (!videoUrl.includes('res.cloudinary.com') || !videoUrl.includes('/video/upload/')) {
    return '';
  }
  const withTransform = videoUrl.replace(
    '/video/upload/',
    `/video/upload/so_0.5,f_auto,q_auto,w_${width}/`
  );
  return withTransform.replace(/\.(mp4|mov|webm|m4v)(\?.*)?$/i, '.jpg');
}

export function getPreviewVideoUrl(videoUrl, width = 420) {
  if (!videoUrl) return '';
  if (!videoUrl.includes('res.cloudinary.com') || !videoUrl.includes('/video/upload/')) {
    return videoUrl;
  }
  if (videoUrl.includes('/video/upload/du_')) {
    return videoUrl;
  }
  return videoUrl.replace(
    '/video/upload/',
    `/video/upload/du_6,so_0,f_auto,q_auto:low,w_${width},ac_none/`
  );
}

export function getFullVideoUrl(videoUrl) {
  if (!videoUrl) return '';
  if (!videoUrl.includes('res.cloudinary.com') || !videoUrl.includes('/video/upload/')) {
    return videoUrl;
  }
  if (videoUrl.includes('/video/upload/f_auto') || videoUrl.includes('/video/upload/q_auto')) {
    return videoUrl;
  }
  return videoUrl.replace('/video/upload/', '/video/upload/f_auto,q_auto:good,w_720/');
}

export function getItemPoster(item, width = 540) {
  if (!item) return '';
  if (item.image) return getOptimizedImageUrl(item.image, width);
  return getVideoPosterUrl(item.video, width);
}
