"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatFileSize } from "@/lib/format";

// Upload a PDF by choosing it or dropping it here.
// onUploaded is called after the server has accepted the file.
export function UploadArea({ maxUploadMb, onUploaded }) {
  const inputRef = useRef(null);
  const showToast = useToast();
  const [isDragging, setIsDragging] = useState(false);
  // The file being sent: { name, size, progress }, or null
  const [upload, setUpload] = useState(null);
  const [error, setError] = useState("");

  // Quick checks, so nobody waits for an upload that will be refused anyway.
  // The server checks everything again, because these can be bypassed.
  function findProblem(files) {
    if (files.length > 1) {
      return "Add one PDF at a time.";
    }
    const [file] = files;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      return `"${file.name}" is not a PDF. Only PDF files can be uploaded.`;
    }
    if (maxUploadMb && file.size > maxUploadMb * 1024 * 1024) {
      return `"${file.name}" is ${formatFileSize(file.size)}. The limit is ${maxUploadMb} MB.`;
    }
    return "";
  }

  async function handleFiles(files) {
    // No files: the user closed the file window, or dropped some text
    if (files.length === 0 || upload) {
      return;
    }
    const problem = findProblem(files);
    setError(problem);
    if (problem) {
      return;
    }

    const [file] = files;
    const details = { name: file.name, size: file.size };
    setUpload({ ...details, progress: 0 });
    try {
      await api.uploadFile("/documents", file, (progress) => setUpload({ ...details, progress }));
      showToast("Document uploaded");
      onUploaded();
    } catch (err) {
      setError(`"${file.name}" was not uploaded. ${err.message}`);
    } finally {
      setUpload(null);
    }
  }

  function handleInputChange(event) {
    handleFiles(Array.from(event.target.files));
    // Lets the user choose the same file again after an error
    event.target.value = "";
  }

  function handleDragOver(event) {
    // Without this the browser would open the PDF instead of giving it to us
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event) {
    // Moving over the text inside the area also sends this event, so ignore that
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <section
      aria-label="Upload a PDF"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-lg border border-dashed px-6 py-8 transition-colors ${
        isDragging ? "border-primary bg-primary-soft" : "border-border-strong/50"
      }`}
    >
      {upload ? (
        <div>
          <p className="font-medium wrap-anywhere">{upload.name}</p>
          <p role="status" className="mt-1 text-sm text-muted">
            {upload.progress < 1 ? `Uploading ${formatFileSize(upload.size)}` : "Checking the file"}
          </p>
          <progress
            value={upload.progress}
            max="1"
            aria-label={`Upload progress of ${upload.name}`}
            className="mt-4 h-2 w-full accent-primary"
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-medium">Drop a PDF here, or choose one</p>
            <p className="mt-1 text-sm text-muted">
              It needs text you can select{maxUploadMb ? `, and can be up to ${maxUploadMb} MB` : ""}.
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleInputChange}
            aria-label="PDF file"
            className="hidden"
          />
          <Button onClick={() => inputRef.current.click()}>
            <Icon name="upload" />
            Choose a PDF
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-5 rounded-sm bg-danger-soft px-3 py-2.5 text-sm wrap-anywhere text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
