"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Play, Pause, RotateCcw, Settings, ImagePlus, ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"

type TimerMode = "pomodoro" | "shortBreak" | "longBreak"

interface TimerSettings {
  pomodoro: number
  shortBreak: number
  longBreak: number
  autoStart: boolean
  accentColor: string
}

interface PomodoroTimerProps {
  onWallpaperUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export default function PomodoroTimer({ onWallpaperUpload }: PomodoroTimerProps) {
  const [mode, setMode] = useState<TimerMode>("pomodoro")
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useState<TimerSettings>({
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    autoStart: false,
    accentColor: "#3b82f6",
  })

  useEffect(() => {
    const savedSettings = localStorage.getItem("pomodoro-settings")
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("pomodoro-settings", JSON.stringify(settings))
  }, [settings])

  const getModeTime = useCallback(
    (selectedMode: TimerMode) => {
      switch (selectedMode) {
        case "pomodoro":
          return settings.pomodoro * 60
        case "shortBreak":
          return settings.shortBreak * 60
        case "longBreak":
          return settings.longBreak * 60
      }
    },
    [settings],
  )

  useEffect(() => {
    const newTime = getModeTime(mode)
    if (!isRunning) {
      setTimeLeft(newTime)
    }
  }, [settings.pomodoro, settings.shortBreak, settings.longBreak, mode, getModeTime])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1)
      }, 1000)
    } else if (timeLeft === 0) {
      setIsRunning(false)

      if (mode === "pomodoro") {
        const newCount = completedPomodoros + 1
        setCompletedPomodoros(newCount)

        const nextMode = newCount % 4 === 0 ? "longBreak" : "shortBreak"
        setMode(nextMode)
        setTimeLeft(getModeTime(nextMode))

        if (settings.autoStart) {
          setIsRunning(true)
        }
      } else {
        setMode("pomodoro")
        setTimeLeft(getModeTime("pomodoro"))

        if (settings.autoStart) {
          setIsRunning(true)
        }
      }
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeLeft, mode, completedPomodoros, settings.autoStart, getModeTime])

  const handleModeChange = (newMode: TimerMode) => {
    setMode(newMode)
    setTimeLeft(getModeTime(newMode))
    setIsRunning(false)
  }

  const handleReset = () => {
    setTimeLeft(getModeTime(mode))
    setIsRunning(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getProgress = () => {
    const total = getModeTime(mode)
    return ((total - timeLeft) / total) * 100
  }

  return (
    <>
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-background/10 backdrop-blur-2xl border-l border-white/10 shadow-2xl z-50 transition-transform duration-300 ease-in-out ${
          showSettings ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="p-6 space-y-6 h-full overflow-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Settings</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(false)}
              className="glass-button rounded-full w-9 h-9"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6">
            {/* Timer Durations */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-foreground">Timer Durations</h3>

              <div className="space-y-2">
                <Label htmlFor="pomodoro" className="text-foreground text-sm">
                  Focus (minutes)
                </Label>
                <Input
                  id="pomodoro"
                  type="number"
                  value={settings.pomodoro}
                  onChange={(e) => setSettings({ ...settings, pomodoro: Number.parseInt(e.target.value) || 25 })}
                  className="glass-button"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shortBreak" className="text-foreground text-sm">
                  Short Break (minutes)
                </Label>
                <Input
                  id="shortBreak"
                  type="number"
                  value={settings.shortBreak}
                  onChange={(e) => setSettings({ ...settings, shortBreak: Number.parseInt(e.target.value) || 5 })}
                  className="glass-button"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="longBreak" className="text-foreground text-sm">
                  Long Break (minutes)
                </Label>
                <Input
                  id="longBreak"
                  type="number"
                  value={settings.longBreak}
                  onChange={(e) => setSettings({ ...settings, longBreak: Number.parseInt(e.target.value) || 15 })}
                  className="glass-button"
                />
              </div>
            </div>

            <div className="h-px bg-white/10" />

            {/* Appearance Section */}
            <div className="space-y-4 p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 shadow-sm">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">Appearance</h3>
                <p className="text-xs text-foreground/50">Personalize your timer</p>
              </div>

              {/* Color Presets */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground/70">Presets</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { name: "Blue", color: "#3b82f6" },
                    { name: "Purple", color: "#a855f7" },
                    { name: "Rose", color: "#f43f5e" },
                    { name: "Emerald", color: "#10b981" },
                    { name: "Amber", color: "#f59e0b" },
                    { name: "Cyan", color: "#06b6d4" },
                    { name: "Pink", color: "#ec4899" },
                    { name: "Indigo", color: "#6366f1" },
                    { name: "Teal", color: "#14b8a6" },
                    { name: "Orange", color: "#f97316" },
                  ].map((preset) => (
                    <button
                      key={preset.color}
                      onClick={() => setSettings({ ...settings, accentColor: preset.color })}
                      className={`w-full aspect-square rounded-lg transition-all duration-200 border-2 shadow-md hover:scale-110 transform ${
                        settings.accentColor === preset.color
                          ? "border-white/50 ring-2 ring-white/30 scale-110"
                          : "border-white/10 hover:border-white/20"
                      }`}
                      style={{ backgroundColor: preset.color }}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>

              {/* Custom Color Picker */}
              <div className="space-y-2 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground/70">Custom Color</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/5 rounded-lg p-2.5">
                  <input
                    id="accentColor"
                    type="color"
                    value={settings.accentColor}
                    onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                    className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent hover:opacity-90 transition-all"
                  />
                  <Input
                    type="text"
                    value={settings.accentColor}
                    onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                    className="glass-button uppercase text-xs border-0 bg-transparent text-foreground placeholder:text-foreground/30"
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-white/10" />

            {/* Auto-start */}
            <div className="flex items-center justify-between">
              <Label htmlFor="autoStart" className="text-foreground text-sm font-medium">
                Auto-start sessions
              </Label>
              <Switch
                id="autoStart"
                checked={settings.autoStart}
                onCheckedChange={(checked) => setSettings({ ...settings, autoStart: checked })}
              />
            </div>

            <div className="h-px bg-white/10" />

            {/* Background Upload */}
            <div className="space-y-2">
              <Label className="text-foreground text-sm font-medium">Background Image</Label>
              <Button
                variant="outline"
                className="w-full glass-button justify-start gap-2 bg-transparent"
                onClick={() => document.getElementById("wallpaper-upload")?.click()}
              >
                <ImagePlus className="h-4 w-4" />
                Upload Wallpaper
              </Button>
              <input
                id="wallpaper-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onWallpaperUpload}
              />
            </div>
          </div>
        </div>
      </div>

      <Button
        size="icon"
        onClick={() => setShowSettings(true)}
        className="fixed top-6 right-6 glass-button hover:glass-button rounded-full w-12 h-12 shadow-lg z-40"
      >
        <Settings className="h-5 w-5" />
      </Button>

      <div className="w-full max-w-lg mx-auto space-y-8">
        <div className="space-y-8">
          {/* Mode selector - minimal floating pill */}
          <div className="flex justify-center">
            <div className="flex gap-1 bg-background/10 backdrop-blur-xl rounded-full p-1 shadow-lg border border-white/10">
              <Button
                variant={mode === "pomodoro" ? "default" : "ghost"}
                onClick={() => handleModeChange("pomodoro")}
                size="sm"
                className={
                  mode === "pomodoro"
                    ? "rounded-full backdrop-blur-sm text-white"
                    : "text-foreground/70 hover:text-foreground rounded-full hover:bg-transparent"
                }
                style={mode === "pomodoro" ? { backgroundColor: settings.accentColor } : {}}
              >
                Focus
              </Button>
              <Button
                variant={mode === "shortBreak" ? "default" : "ghost"}
                onClick={() => handleModeChange("shortBreak")}
                size="sm"
                className={
                  mode === "shortBreak"
                    ? "rounded-full backdrop-blur-sm text-white"
                    : "text-foreground/70 hover:text-foreground rounded-full hover:bg-transparent"
                }
                style={mode === "shortBreak" ? { backgroundColor: settings.accentColor } : {}}
              >
                Short
              </Button>
              <Button
                variant={mode === "longBreak" ? "default" : "ghost"}
                onClick={() => handleModeChange("longBreak")}
                size="sm"
                className={
                  mode === "longBreak"
                    ? "rounded-full backdrop-blur-sm text-white"
                    : "text-foreground/70 hover:text-foreground rounded-full hover:bg-transparent"
                }
                style={mode === "longBreak" ? { backgroundColor: settings.accentColor } : {}}
              >
                Long
              </Button>
            </div>
          </div>

          <div className="relative py-8">
            <svg className="w-full h-auto max-w-xs mx-auto" viewBox="0 0 240 240">
              <defs>
                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={settings.accentColor} stopOpacity="1" />
                  <stop offset="50%" stopColor={settings.accentColor} stopOpacity="0.8" />
                  <stop offset="100%" stopColor={settings.accentColor} stopOpacity="0.6" />
                </linearGradient>
              </defs>
              {/* Background circle */}
              <circle cx="120" cy="120" r="110" fill="none" stroke="oklch(0.18 0.04 265 / 0.2)" strokeWidth="4" />
              {/* Progress circle */}
              <circle
                cx="120"
                cy="120"
                r="110"
                fill="none"
                stroke="url(#progressGradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 110}`}
                strokeDashoffset={`${2 * Math.PI * 110 * (1 - getProgress() / 100)}`}
                transform="rotate(-90 120 120)"
                className="transition-all duration-1000 ease-linear"
                style={{ filter: `drop-shadow(0 0 6px ${settings.accentColor}40)` }}
              />
            </svg>

            {/* Time display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-6xl md:text-7xl font-extralight tracking-wider text-foreground tabular-nums">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => setIsRunning(!isRunning)}
              className="glass-button hover:glass-button w-16 h-16 rounded-full shadow-lg transition-all hover:scale-105"
            >
              {isRunning ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={handleReset}
              className="glass-button hover:glass-button w-12 h-12 rounded-full shadow-lg transition-all hover:scale-105"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {mode === "pomodoro" && completedPomodoros > 0 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all shadow-sm ${
                  i < completedPomodoros % 4 ? "" : "bg-muted-foreground/20"
                }`}
                style={
                  i < completedPomodoros % 4
                    ? { backgroundColor: settings.accentColor, boxShadow: `0 0 4px ${settings.accentColor}80` }
                    : {}
                }
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
