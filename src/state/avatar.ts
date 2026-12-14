/** Свой аватар: выбрать фото из галереи, обрезать в квадрат и уменьшить до 320 px (JPEG ~20 КБ, хранится в профиле) */
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const SIDE = 320;

export async function pickAvatar(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
  if (r.canceled || !r.assets?.length) return null;
  const { uri, width, height } = r.assets[0];
  const k = SIDE / Math.max(1, Math.min(width || SIDE, height || SIDE));
  const w = Math.round((width || SIDE) * k), h = Math.round((height || SIDE) * k);
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ width: w, height: h });
  ctx.crop({ originX: Math.floor((w - SIDE) / 2), originY: Math.floor((h - SIDE) / 2), width: SIDE, height: SIDE });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
  return out.base64 ? 'data:image/jpeg;base64,' + out.base64 : out.uri;
}
