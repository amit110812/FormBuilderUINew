
export default function Upload() {
  return (
    <div className="p-8">
      <h1 className="text-xl font-bold mb-4">Data Upload</h1>
      <input type="file" className="border p-2" />
      <p className="text-sm text-gray-500 mt-2">CSV / Excel (max 100MB)</p>
    </div>
  );
}
