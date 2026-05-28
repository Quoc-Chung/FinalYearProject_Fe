import { useState } from "react";
import mediaAPI from "@/api/media/mediaAPI";

export interface MediaItem {
  file: File; // giữ file gốc để upload sau
  localUrl: string;
  mimeType: string;
  thumbnailUrl: string;
  fileName: string;
  fileSize: number;
  width?: number;
  height?: number;
  duration?: number;
  // Sau khi upload xong mới có
  objectKey?: string;
  thumbnailKey?: string;
}

export interface UploadedMediaItem extends MediaItem {
  objectKey: string;
  thumbnailKey: string;
}

const getImageDimensions = (
  url: string,
): Promise<{ width: number; height: number }> =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });

const getVideoMeta = (
  url: string,
): Promise<{
  duration: number;
  thumbnail: string;
  width: number;
  height: number;
}> =>
  new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.currentTime = 1;
    video.addEventListener("seeked", () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d")?.drawImage(video, 0, 0);
      resolve({
        duration: video.duration,
        thumbnail: canvas.toDataURL("image/jpeg"),
        width: video.videoWidth,
        height: video.videoHeight,
      });
      video.remove();
    });
    video.addEventListener("error", () =>
      resolve({ duration: 0, thumbnail: "", width: 0, height: 0 }),
    );
    video.load();
  });

const dataUrlToBlob = (dataUrl: string): Blob => {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const binary = atob(data);
  const arr = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
  return new Blob([arr], { type: mime });
};

export function useMediaUpload() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);

  const addFiles = async (files: FileList) => {
    const newItems: MediaItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const localUrl = URL.createObjectURL(file);
      const mimeType = file.type;
      let width = 0,
        height = 0,
        duration: number | undefined;
      let thumbnailUrl = localUrl;

      if (mimeType.startsWith("video/")) {
        const meta = await getVideoMeta(localUrl);
        width = meta.width;
        height = meta.height;
        duration = meta.duration;
        thumbnailUrl = meta.thumbnail;
      } else {
        const dims = await getImageDimensions(localUrl);
        width = dims.width;
        height = dims.height;
      }

      newItems.push({
        file,
        localUrl,
        mimeType,
        thumbnailUrl,
        fileName: file.name,
        fileSize: file.size,
        width,
        height,
        duration,
      });
    }

    setMediaItems((prev) => [...prev, ...newItems].slice(0, 10));
  };

  const uploadAll = async (): Promise<UploadedMediaItem[]> => {
    // setUploading(true);
    const results: UploadedMediaItem[] = [];

    try {
      for (const item of mediaItems) {
        if (item.objectKey && item.file === undefined) {
          console.log("Skipping existing media:", item.fileName);
          results.push({
            ...item,
            objectKey: item.objectKey,
            thumbnailKey: item.thumbnailKey || "",
          });
          continue;
        }

        let thumbnailKey = "";

        // Upload thumbnail cho video
        if (
          item.mimeType.startsWith("video/") &&
          item.thumbnailUrl.startsWith("data:")
        ) {
          const thumbBlob = dataUrlToBlob(item.thumbnailUrl);
          const thumbFile = new File(
            [thumbBlob],
            `thumb_${item.fileName}.jpg`,
            { type: "image/jpeg" },
          );
          const thumbRes = await mediaAPI.getPresignedUrl(
            thumbFile.name,
            "image/jpeg",
          );
          const thumbData = thumbRes.data?.[0];
          if (thumbData) {
            await mediaAPI.uploadToPresignedUrl(
              thumbData.presignedUrl,
              thumbFile,
              "image/jpeg",
            );
            thumbnailKey = thumbData.objectKey;
          }
        }

        // Upload file chính
        const presignedRes = await mediaAPI.getPresignedUrl(
          item.fileName,
          item.mimeType,
        );
        const presignedData = presignedRes.data?.[0];
        if (!presignedData)
          throw new Error(`Không lấy được presigned URL cho ${item.fileName}`);

        await mediaAPI.uploadToPresignedUrl(
          presignedData.presignedUrl,
          item.file,
          item.mimeType,
        );

        results.push({
          ...item,
          objectKey: presignedData.objectKey,
          thumbnailKey,
        });
      }
    } finally {
      setUploading(false);
    }

    return results;
  };

  const removeItem = (index: number) => {
    setMediaItems((prev) => prev.filter((_, i) => i !== index));
  };

  const reset = () => setMediaItems([]);

  const setInitialItems = (items: MediaItem[]) => setMediaItems(items);

  return { mediaItems, uploading, addFiles, uploadAll, removeItem, reset, setInitialItems };
}
