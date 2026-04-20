import { useEffect, useState, useRef, type FormEvent } from 'react'
import { uploadsAPI, type Upload as UploadType } from '../api/client'

export default function UploadPage() {
  const [uploads, setUploads] = useState<UploadType[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchUploads = () => {
    setLoading(true)
    uploadsAPI.getAll()
      .then(res => setUploads(res.data.uploads))
      .catch(() => setUploads([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUploads() }, [])

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500)
      return () => clearTimeout(t)
    }
  }, [toast])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!file) return
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('title', title)
      formData.append('author', author)
      formData.append('document', file)
      await uploadsAPI.create(formData)
      setToast({ type: 'success', msg: 'Document uploaded successfully!' })
      setTitle('')
      setAuthor('')
      setFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      fetchUploads()
    } catch {
      setToast({ type: 'error', msg: 'Upload failed. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) setFile(droppedFile)
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {toast && (
        <div className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium animate-fade-in ${
          toast.type === 'success' ? 'bg-accent-green/90 text-white' : 'bg-accent-red/90 text-white'
        }`}>
          {toast.msg}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold text-coffee-900 tracking-tight">Document Upload</h1>
        <p className="text-coffee-500 mt-1">Upload and manage internal reports and documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-coffee-200/80 p-6 shadow-sm sticky top-24">
            <h2 className="text-lg font-semibold text-coffee-900 mb-5">Upload New Document</h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="upload-title" className="block text-sm font-medium text-coffee-700 mb-1.5">
                  Title <span className="text-accent-red">*</span>
                </label>
                <input
                  type="text"
                  id="upload-title"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  placeholder="Document title"
                  className="w-full px-4 py-2.5 rounded-xl border border-coffee-200 bg-coffee-50/50 text-coffee-900 placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500/30 focus:border-coffee-500 transition-all text-sm"
                />
              </div>

              <div>
                <label htmlFor="upload-author" className="block text-sm font-medium text-coffee-700 mb-1.5">
                  Author
                </label>
                <input
                  type="text"
                  id="upload-author"
                  value={author}
                  onChange={e => setAuthor(e.target.value)}
                  placeholder="Author name"
                  className="w-full px-4 py-2.5 rounded-xl border border-coffee-200 bg-coffee-50/50 text-coffee-900 placeholder:text-coffee-400 focus:outline-none focus:ring-2 focus:ring-coffee-500/30 focus:border-coffee-500 transition-all text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-coffee-700 mb-1.5">
                  Document File <span className="text-accent-red">*</span>
                </label>
                <div
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                    dragOver
                      ? 'border-coffee-500 bg-coffee-100/50'
                      : file
                        ? 'border-accent-green/50 bg-accent-green/5'
                        : 'border-coffee-300 hover:border-coffee-400 bg-coffee-50/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="upload-file"
                    onChange={e => setFile(e.target.files?.[0] ?? null)}
                    className="hidden"
                  />
                  {file ? (
                    <div className="space-y-1">
                      <svg className="w-8 h-8 mx-auto text-accent-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm font-medium text-coffee-800">{file.name}</p>
                      <p className="text-xs text-coffee-400">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <svg className="w-8 h-8 mx-auto text-coffee-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="text-sm text-coffee-500">
                        <span className="font-medium text-coffee-700">Click to browse</span> or drag and drop
                      </p>
                      <p className="text-xs text-coffee-400">Any document format</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                id="upload-submit-btn"
                disabled={submitting || !file || !title}
                className="w-full px-5 py-2.5 rounded-xl bg-gradient-to-r from-coffee-700 to-coffee-800 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Uploading...
                  </span>
                ) : (
                  'Add Document'
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-coffee-900">Uploaded Documents</h2>
            <span className="text-sm text-coffee-400">{uploads.length} document{uploads.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-coffee-100 rounded-xl animate-shimmer" />
              ))}
            </div>
          ) : uploads.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-coffee-300 p-12 text-center">
              <svg className="w-12 h-12 mx-auto text-coffee-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-coffee-700">No Reports Uploaded</h3>
              <p className="text-coffee-400 mt-1 text-sm">Use the form to upload your first document.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {uploads.map((doc, i) => (
                <div
                  key={doc.document_id}
                  className="bg-white rounded-xl border border-coffee-200/80 p-5 shadow-sm hover:shadow-md transition-shadow duration-200 animate-fade-in-up"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-coffee-100 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-coffee-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-coffee-900 truncate">{doc.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-coffee-400">
                        {doc.author && <span>by {doc.author}</span>}
                        <span>
                          {new Date(doc.uploaded_at).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-coffee-50 border border-coffee-200 text-coffee-600 text-xs font-medium hover:bg-coffee-100 hover:text-coffee-800 transition-colors"
                    >
                      Download
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
