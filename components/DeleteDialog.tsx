'use client'

import { useEffect, useRef } from 'react'

interface DeleteDialogProps {
  title: string
  onCancel: () => void
  onConfirm: () => void
}

export default function DeleteDialog({ title, onCancel, onConfirm }: DeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    // showModal: Esc-ээр хаах, фокусыг цонхонд барих ажлыг browser хийнэ
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-text"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      // Цонхны гадна талд дарахад хаана
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-gray-700 bg-[#202123] p-0 text-white shadow-2xl backdrop:bg-black/60"
    >
      <div className="p-6">
        <h2 id="delete-dialog-title" className="text-lg font-semibold">
          Яриаг устгах уу?
        </h2>
        <p id="delete-dialog-text" className="mt-2 text-sm text-gray-300 break-words">
          «{title}» яриа бүрмөсөн устана. Буцааж сэргээх боломжгүй.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg border border-gray-600 px-4 py-2 text-sm hover:bg-gray-800 transition-colors"
          >
            Болих
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-700 transition-colors"
          >
            Устгах
          </button>
        </div>
      </div>
    </dialog>
  )
}
