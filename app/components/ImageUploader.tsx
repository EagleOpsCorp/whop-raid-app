"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, Image as ImageIcon } from "lucide-react"
import { Text } from "frosted-ui"
import { toast } from "react-hot-toast"

interface ImageUploaderProps {
	onImageUploaded: (url: string) => void
	className?: string
}

export function ImageUploader({ onImageUploaded, className = "" }: ImageUploaderProps) {
	const [isUploading, setIsUploading] = useState(false)
	const [preview, setPreview] = useState<string | null>(null)

	const onDrop = useCallback(async (acceptedFiles: File[]) => {
		const file = acceptedFiles[0]
		if (!file) return

		// Check file size (max 10MB)
		if (file.size > 10 * 1024 * 1024) {
			toast.error("File size must be less than 10MB")
			return
		}

		// Show preview
		const objectUrl = URL.createObjectURL(file)
		setPreview(objectUrl)

		// Upload file
		setIsUploading(true)
		try {
			const formData = new FormData()
			formData.append("file", file)

			const response = await fetch("/api/upload", {
				method: "POST",
				body: formData,
			})

			const data = await response.json()

			if (!response.ok) {
				throw new Error(data.error || "Upload failed")
			}

			// Insert markdown image syntax at cursor position
			const markdownImage = `![${file.name}](${data.url})`
			onImageUploaded(markdownImage)
			
			toast.success("Image uploaded successfully!")
			
			// Clear preview after successful upload
			setTimeout(() => {
				setPreview(null)
				URL.revokeObjectURL(objectUrl)
			}, 2000)
		} catch (error: Error | unknown) {
			console.error("Upload error:", error)
			toast.error(error instanceof Error ? error.message : "Failed to upload image")
			setPreview(null)
			URL.revokeObjectURL(objectUrl)
		} finally {
			setIsUploading(false)
		}
	}, [onImageUploaded])

	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		onDrop,
		accept: {
			"image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
		},
		maxFiles: 1,
		disabled: isUploading,
	})

	const clearPreview = () => {
		if (preview) {
			URL.revokeObjectURL(preview)
			setPreview(null)
		}
	}

	return (
		<div className={className}>
			{preview ? (
				<div className="relative">
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img 
						src={preview} 
						alt="Upload preview" 
						className="max-h-32 rounded-lg border border-gray-300 dark:border-gray-600"
					/>
					{!isUploading && (
						<button
							onClick={clearPreview}
							className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white hover:bg-red-600"
						>
							<X size={14} />
						</button>
					)}
					{isUploading && (
						<div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
						<Text as="p" size="1" className="text-white">Uploading...</Text>
						</div>
					)}
				</div>
			) : (
				<div
					{...getRootProps()}
					className={`
						border-2 border-dashed rounded-lg p-4 text-center cursor-pointer
						transition-colors duration-200
						${isDragActive 
							? "border-gray-500 bg-gray-50 dark:bg-gray-800" 
							: "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-white/5"
						}
						${isUploading ? "opacity-50 cursor-not-allowed" : ""}
					`}
				>
					<input {...getInputProps()} />
					<div className="flex flex-col items-center gap-2">
						{isDragActive ? (
							<ImageIcon size={24} className="text-blue-500" />
						) : (
							<Upload size={24} className="text-gray-400" />
						)}
						<Text as="p" size="1" color="gray">
							{isDragActive 
								? "Drop image here" 
								: "Click or drag image to upload"
							}
						</Text>
						<Text as="p" size="1" color="gray" className="text-xs">
							Max 10MB • JPG, PNG, GIF, WebP
						</Text>
					</div>
				</div>
			)}
		</div>
	)
}