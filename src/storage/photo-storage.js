import * as ImagePicker from 'expo-image-picker';
import { copyAsync, deleteAsync, documentDirectory, makeDirectoryAsync, readDirectoryAsync } from 'expo-file-system/legacy';

// Fotos das peças anexadas aos itens do pedido.
// A câmera e a galeria devolvem arquivos temporários; aqui eles são copiados para
// uma pasta do próprio app, que continua existindo depois que o app é fechado.
// No pedido fica guardado só o endereço (uri) do arquivo, nunca a imagem em si.
const PHOTOS_DIR = documentDirectory ? `${documentDirectory}order-photos/` : null;

export const PHOTOS_PER_ITEM_MAX = 6;

// Qualidade 0,6 deixa cada foto com algumas centenas de KB, suficiente para reconhecer a peça.
const PICKER_OPTIONS = { mediaTypes: ['images'], quality: 0.6, exif: false };

async function ensureDir() {
  if (!PHOTOS_DIR) return;
  await makeDirectoryAsync(PHOTOS_DIR, { intermediates: true }).catch(() => {});
}

async function persistAsset(asset) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const createdAt = new Date().toISOString();
  if (!PHOTOS_DIR) return { id, uri: asset.uri, createdAt };

  await ensureDir();
  const extension = (asset.uri.split('.').pop() || 'jpg').split('?')[0].toLowerCase();
  const target = `${PHOTOS_DIR}${id}.${extension.length <= 4 ? extension : 'jpg'}`;
  await copyAsync({ from: asset.uri, to: target });
  return { id, uri: target, createdAt };
}

// Abre a câmera. Devolve a foto salva ou null (cancelou ou negou a permissão).
// Lança { code: 'permission' } quando a permissão é negada, para a tela explicar.
export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    const error = new Error('Permissão da câmera negada.');
    error.code = 'permission';
    throw error;
  }
  const result = await ImagePicker.launchCameraAsync(PICKER_OPTIONS);
  if (result.canceled || !result.assets?.length) return [];
  return [await persistAsset(result.assets[0])];
}

// Abre a galeria para escolher uma ou mais fotos já existentes.
export async function pickPhotos(limit = PHOTOS_PER_ITEM_MAX) {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    const error = new Error('Permissão da galeria negada.');
    error.code = 'permission';
    throw error;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    ...PICKER_OPTIONS,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
  });
  if (result.canceled || !result.assets?.length) return [];
  return Promise.all(result.assets.slice(0, limit).map(persistAsset));
}

// Apaga da pasta as fotos que nenhum pedido usa mais: fotos removidas na edição,
// tiradas em um formulário que não foi salvo ou de pedidos excluídos.
export async function cleanupOrphanPhotos(orders) {
  if (!PHOTOS_DIR) return 0;
  const used = new Set(
    orders.flatMap((order) => (order.items || []).flatMap((item) => (item.photos || []).map((photo) => photo.uri)))
  );
  let files = [];
  try {
    files = await readDirectoryAsync(PHOTOS_DIR);
  } catch (error) {
    return 0; // pasta ainda não existe
  }
  const orphans = files.map((name) => `${PHOTOS_DIR}${name}`).filter((uri) => !used.has(uri));
  await Promise.all(orphans.map((uri) => deleteAsync(uri, { idempotent: true }).catch(() => {})));
  return orphans.length;
}
