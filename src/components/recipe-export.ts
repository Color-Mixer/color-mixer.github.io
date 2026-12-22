import { Capacitor, registerPlugin } from '@capacitor/core';

const RecipeExport = registerPlugin<{
  save(options: { name: string; mime: string; data: string }): Promise<{ saved: boolean }>;
}>('RecipeExport');

export async function saveRecipeFile(blob: Blob, name: string) {
  if (Capacitor.getPlatform() === 'android') {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(reader.error);
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.readAsDataURL(blob);
    });
    return (await RecipeExport.save({ name, mime: blob.type, data })).saved;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
