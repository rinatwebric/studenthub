/**
 * The demo keeps media in the same localStorage document as messages, so a
 * reload keeps everything visible without a Firebase project or a server.
 * Data URLs are used instead of object URLs for exactly that reason.
 */
export const storage = { __demoStorage: true } as const;

export const ref = (base: unknown, ...segments: string[]) => ({
  kind: 'demo-storage-ref' as const,
  base,
  segments
});

type DemoStorageRef = ReturnType<typeof ref> & { __demoUrl?: string };

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(blob);
  });

export const uploadBytes = async (target: DemoStorageRef, blob: Blob) => {
  const dataUrl = await toDataUrl(blob);
  target.__demoUrl = dataUrl;
  return { ref: target, blob, dataUrl };
};

export const getDownloadURL = async (target: DemoStorageRef) => {
  if (!target.__demoUrl) {
    throw new Error('Файл ещё не загружен');
  }
  return target.__demoUrl;
};
