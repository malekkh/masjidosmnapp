/** Browser only: scales a large photo down to the size the server keeps anyway, as a JPEG. */
export async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file); // applies the phone's orientation
  try {
    const scale = Math.min(1, 1600 / bitmap.width, 2400 / bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.fillStyle = "#fff"; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) throw new Error("could not encode");
    return new File([blob], "poster.jpg", { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}
