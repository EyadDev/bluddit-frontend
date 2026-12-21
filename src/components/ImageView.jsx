import { useEffect, useRef, useState } from 'react'
import Button from './Button'

export default function ImageView({ onFileChange }) {
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)
  const isActiveRef = useRef(true)

  useEffect(() => {
    isActiveRef.current = true
    return () => {
      isActiveRef.current = false
    }
  }, [])

  function handleFile(file) {
    setError('')

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Images must be 5 MB or smaller.')
      return
    }

    const reader = new FileReader()

    reader.onerror = () => {
      if (isActiveRef.current) {
        setError('Could not read that image.')
      }
    }

    reader.onload = () => {
      const image = new Image()

      image.onerror = () => {
        if (isActiveRef.current) {
          setError('That file is not a valid image.')
        }
      }

      image.onload = () => {
        if (isActiveRef.current) {
          setPreview(String(reader.result))
          onFileChange?.(file)
        }
      }

      image.src = String(reader.result)
    }

    reader.readAsDataURL(file)
  }

  function handleInputChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    handleFile(file)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  return (
    <div
      className={`image-view${isDragging ? ' is-dragging' : ''}${preview ? ' has-preview' : ''}`}
      onDragEnter={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {preview ? (
        <div className="image-view__preview">
          <img src={preview} alt="Selected post preview" />
          <div className="image-view__actions">
            <Button
              text="Change"
              type="button"
              onClick={() => inputRef.current?.click()}
            />
            <Button
              text="Discard"
              type="button"
              onClick={() => {
                setPreview('')
                setError('')
                onFileChange?.(null)
              }}
            />
          </div>
        </div>
      ) : (
        <div className="image-view__empty">
          <p>Drag and drop an image here, or select a file.</p>
          <Button
            text="Select File"
            type="button"
            onClick={() => inputRef.current?.click()}
          />
        </div>
      )}

      <input
        ref={inputRef}
        className="image-view__input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
      />

      {error && (
        <p className="image-view__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
