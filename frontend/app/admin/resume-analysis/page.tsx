"use client";

import { useState } from "react";

const ZIP_UPLOAD_ENDPOINT = `${process.env.NEXT_PUBLIC_API_URL}/resume-analysis/upload-zip`;

export default function AdminResumeAnalysisPage() {
  const [selectedZip, setSelectedZip] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "Upload a ZIP file containing resumes to begin processing.",
  );
  const [rawResult, setRawResult] = useState("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setSelectedZip(null);
      return;
    }

    const isZipFile =
      file.type === "application/zip" ||
      file.type === "application/x-zip-compressed" ||
      file.name.toLowerCase().endsWith(".zip");

    if (!isZipFile) {
      setSelectedZip(null);
      setStatusMessage("Please choose a ZIP file.");
      return;
    }

    setSelectedZip(file);
    setStatusMessage(`Ready to upload ${file.name}.`);
    setRawResult("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedZip) {
      setStatusMessage("Select a ZIP file before submitting.");
      return;
    }

    if (!ZIP_UPLOAD_ENDPOINT) {
      setStatusMessage("ZIP upload endpoint is not configured.");
      return;
    }

    setIsUploading(true);
    setStatusMessage("Uploading ZIP to backend...");
    setRawResult("");

    try {
        const formData = new FormData();
        formData.append("zip_file", selectedZip);

        const response = await fetch(ZIP_UPLOAD_ENDPOINT, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("Failed to upload ZIP file.");
        }

        const responseText = await response.text();

        setRawResult(responseText || "No response body returned.");
        setStatusMessage("ZIP uploaded successfully.");
        } catch (error) {
        setStatusMessage("Failed to upload ZIP file.");
        } finally {
        setIsUploading(false);
        }
  };

  return (
    <main className="resume-analysis-page">
      <style>{`
        .resume-analysis-page {
          min-height: 100vh;
          padding: 48px 20px;
          background: radial-gradient(circle at top, #eff6ff 0%, #f8fafc 45%, #ffffff 100%);
          color: #0f172a;
          font-family: Inter, system-ui, sans-serif;
        }
        .resume-shell {
          max-width: 860px;
          margin: 0 auto;
        }
        .hero-card {
          background: rgba(255, 255, 255, 0.9);
          border: 1px solid rgba(226, 232, 240, 0.9);
          border-radius: 28px;
          box-shadow: 0 24px 80px rgba(15, 23, 42, 0.08);
          overflow: hidden;
        }
        .hero-top {
          padding: 32px 32px 18px;
          background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #2563eb 100%);
          color: #fff;
        }
        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.12);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        .hero-title {
          margin: 18px 0 10px;
          font-size: clamp(30px, 4vw, 46px);
          line-height: 1.05;
          letter-spacing: -0.04em;
        }
        .hero-copy {
          margin: 0;
          max-width: 60ch;
          color: rgba(255, 255, 255, 0.84);
          font-size: 15px;
          line-height: 1.6;
        }
        .hero-body {
          padding: 28px 32px 32px;
        }
        .upload-box {
          border: 1.5px dashed #cbd5e1;
          border-radius: 22px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          padding: 28px;
        }
        .upload-label {
          display: block;
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 10px;
        }
        .upload-input {
          width: 100%;
          display: block;
          padding: 14px;
          border-radius: 14px;
          border: 1px solid #cbd5e1;
          background: #fff;
          color: #334155;
        }
        .meta-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 14px;
          font-size: 13px;
          color: #475569;
        }
        .meta-chip {
          padding: 8px 12px;
          border-radius: 999px;
          background: #eff6ff;
          color: #1d4ed8;
          font-weight: 700;
        }
        .actions-row {
          display: flex;
          gap: 12px;
          margin-top: 22px;
          flex-wrap: wrap;
        }
        .submit-btn {
          border: none;
          border-radius: 14px;
          padding: 14px 18px;
          background: linear-gradient(135deg, #2563eb, #0f172a);
          color: #fff;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
          box-shadow: 0 12px 28px rgba(37, 99, 235, 0.25);
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
        }
        .submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .status-card {
          margin-top: 18px;
          padding: 16px 18px;
          border-radius: 18px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }
        .status-title {
          margin: 0 0 6px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #64748b;
        }
        .status-text {
          margin: 0;
          color: #0f172a;
          line-height: 1.6;
          word-break: break-word;
        }
        .result-box {
          margin-top: 14px;
          padding: 16px 18px;
          border-radius: 18px;
          background: #0f172a;
          color: #e2e8f0;
          overflow: auto;
          white-space: pre-wrap;
          word-break: break-word;
          font-size: 13px;
          line-height: 1.6;
        }
        @media (max-width: 640px) {
          .hero-top, .hero-body { padding-left: 20px; padding-right: 20px; }
          .upload-box { padding: 20px; }
        }
      `}</style>

      <div className="resume-shell">
        <section className="hero-card">
          <div className="hero-top">
            <span className="eyebrow">Resume Analysis</span>
            <h1 className="hero-title">
              Upload a ZIP bundle for batch processing.
            </h1>
            <p className="hero-copy">
              Admin ZIP uploads are forwarded to the backend, which posts the
              file to the resume server.
            </p>
          </div>

          <div className="hero-body">
            <form onSubmit={handleSubmit}>
              <div className="upload-box">
                <label className="upload-label" htmlFor="resume-zip-upload">
                  ZIP file
                </label>
                <input
                  id="resume-zip-upload"
                  className="upload-input"
                  type="file"
                  accept=".zip,application/zip,application/x-zip-compressed"
                  onChange={handleFileChange}
                />

                <div className="meta-row">
                  <span className="meta-chip">ZIP only</span>
                  <span>
                    {selectedZip ? selectedZip.name : "No file selected"}
                  </span>
                </div>

                <div className="actions-row">
                  <button
                    className="submit-btn"
                    type="submit"
                    disabled={isUploading || !selectedZip}
                  >
                    {isUploading ? "Uploading..." : "Upload ZIP"}
                  </button>
                </div>
              </div>

              <div className="status-card">
                <p className="status-title">Status</p>
                <p className="status-text">{statusMessage}</p>
              </div>

              {rawResult ? <pre className="result-box">{rawResult}</pre> : null}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
