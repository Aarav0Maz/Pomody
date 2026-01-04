"use client"

import type React from "react"

import { useState, useEffect } from "react"
import PomodoroTimer from "@/components/pomodoro-timer"

export default function Home() {
  const [wallpaper, setWallpaper] = useState<string | null>(null)

  useEffect(() => {
    const savedWallpaper = localStorage.getItem("pomodoro-wallpaper")
    if (savedWallpaper) {
      setWallpaper(savedWallpaper)
    }
  }, [])

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageData = event.target?.result as string
        setWallpaper(imageData)
        localStorage.setItem("pomodoro-wallpaper", imageData)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <main className="min-h-screen relative overflow-hidden">
      {wallpaper ? (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${wallpaper})` }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted" />
      )}

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <PomodoroTimer onWallpaperUpload={handleWallpaperUpload} />
      </div>
    </main>
  )
}
