"use client";

import { useMemo, useState } from "react";

type PreviewImage = {
  id: string;
  src: string;
  name: string;
};

export default function BeforeAfterUploader() {
  const [description, setDescription] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("");

  const previews = useMemo(
    () =>
      selectedFiles.map((file, index) => ({
        id: `${file.name}-${index}`,
        src: URL.createObjectURL(file),
        name: file.name,
      })),
    [selectedFiles],
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setStatus("");
    if (!e.target.files) return;
    setSelectedFiles(Array.from(e.target.files).slice(0, 4));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (selectedFiles.length === 0) {
      setStatus("Please choose at least one image.");
      return;
    }
    setStatus("Preview ready. Please save your project details and send it to the scheduling team.");
  }

  return (
    <div className="panel">
      <form className="upload-form" onSubmit={handleSubmit}>
        <label>
          Choose before and after images (up to 4)
          <input type="file" accept="image/*" multiple onChange={handleFileChange} />
        </label>
        <label>
          Project description or notes
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={5}
            placeholder="Describe the concrete scope, location, and what changed from before to after"
          />
        </label>
        <button className="btn btn-primary" type="submit">Preview Project</button>
      </form>

      {status ? <p className="form-status">{status}</p> : null}

      {previews.length > 0 && (
        <div className="gallery-grid">
          {previews.map((image) => (
            <div key={image.id} className="preview-thumb">
              <img src={image.src} alt={image.name} />
              <div className="preview-caption">{image.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
