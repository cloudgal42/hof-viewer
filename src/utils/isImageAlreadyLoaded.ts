export function isImageAlreadyLoaded(src: string) {
  const imgObj = new Image();

  imgObj.src = src;
  return imgObj.complete;
}
