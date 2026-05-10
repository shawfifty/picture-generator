const DEMO_IMAGE_PATH = "/assets/demo-forest.png";
const DEMO_IMAGE_ERROR = "示例图片加载失败，请直接上传一张图片。";

export async function readDemoImageAsDataUrl(): Promise<string> {
  const response = await fetch(DEMO_IMAGE_PATH);

  if (!response.ok) {
    throw new Error(DEMO_IMAGE_ERROR);
  }

  return readBlobAsDataUrl(await response.blob());
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(DEMO_IMAGE_ERROR));
      }
    };
    reader.onerror = () => reject(new Error(DEMO_IMAGE_ERROR));
    reader.readAsDataURL(blob);
  });
}
