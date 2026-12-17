"use client";

import { Compass, Flag, Keyboard, MapPin, X } from "lucide-react";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="遊び方ガイド"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-indigo-400/25 bg-[#121029] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-bold text-white">遊び方ガイド</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-300">
          <div className="flex items-start gap-3">
            <Compass className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold text-white">1. 風景を見渡して手がかりを探す</p>
              <p className="text-xs text-slate-300">
                ドラッグで視点を動かし、マウスホイールや左上のコントロールでズームできます。標識・建物・自然から撮影場所を推測しましょう（時間制限なし）。
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
            <div>
              <p className="font-semibold text-white">2. 右上の地図にピンを立てて Make guess</p>
              <p className="text-xs text-slate-300">
                右上の地図をクリックして青いピンを配置し、<strong>Make guess</strong> ボタンで確定します。日本限定モードでは国土地理院地図と OpenStreetMap を切り替えられます。
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Flag className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold text-white">3. 全5ラウンドでハイスコアを目指す</p>
              <p className="text-xs text-slate-300">
                正解地点（旗アイコン）に近いほど高得点（1ラウンド最大 5,000点・合計 25,000点満点）。150m 以内で満点です。自己ベストはブラウザに自動保存されます。
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <Keyboard className="mt-0.5 h-5 w-5 shrink-0 text-purple-300" />
            <div className="text-xs text-slate-300">
              <strong className="text-white">ショートカット:</strong> ピン配置後に{" "}
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-white">
                Space
              </kbd>{" "}
              キーを押すとそのまま推測を確定できます。
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
