import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { firebaseStorage, isFirebaseConfigured } from "./firebase";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(String(e.target?.result || ""));
    reader.onerror = () => reject(new Error("อ่านไฟล์ไม่สำเร็จ"));
    reader.readAsDataURL(file);
  });
}

export async function uploadFileToFirebaseStorage(file, folder = "uploads") {
  if (!file) throw new Error("ไม่พบไฟล์สำหรับอัปโหลด");

  if (!isFirebaseConfigured || !firebaseStorage) {
    return readFileAsDataUrl(file);
  }

  try {
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const storageRef = ref(firebaseStorage, `${folder}/${safeName}`);
    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type || "application/octet-stream",
    });
    return await getDownloadURL(snapshot.ref);
  } catch {
    // Graceful fallback if Firebase Storage bucket has not been initialized in Console yet
    return readFileAsDataUrl(file);
  }
}
