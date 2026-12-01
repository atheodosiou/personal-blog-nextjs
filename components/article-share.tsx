"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { socialPlatforms, socialShareUrl } from "@/lib/article-sharing";

const subscribe = () => () => {};
const supportsNativeShare = () => typeof navigator.share === "function";
const noNativeShare = () => false;
const labels = { linkedin: "LinkedIn", x: "X", reddit: "Reddit" };

export function ArticleShare({ url, title }: { url: string; title: string }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const fallbackInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const nativeShare = useSyncExternalStore(subscribe, supportsNativeShare, noNativeShare);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !disclosure.current?.contains(event.target)) {
        if (disclosure.current) disclosure.current.open = false;
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && disclosure.current?.open) {
        disclosure.current.open = false;
        disclosure.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  useEffect(() => {
    if (fallback) {
      fallbackInput.current?.focus();
      fallbackInput.current?.select();
    }
  }, [fallback]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setFallback(false);
      setMessage("Article link copied.");
    } catch {
      setFallback(true);
      setMessage("Select and copy the article link below.");
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url });
      if (disclosure.current) disclosure.current.open = false;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("Sharing is unavailable. Use a social link or Copy link.");
      }
    }
  }

  return (
    <div className="article-share">
      <button type="button" className="text-link" onClick={copy}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <details ref={disclosure} className="share-disclosure">
        <summary className="text-link"><Share2 size={16} aria-hidden="true" /> Share</summary>
        <div className="share-options" role="group" aria-label="Share this article">
          {socialPlatforms.map((platform) => (
            <a key={platform} href={socialShareUrl(platform, url, title)} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${labels[platform]} (opens in a new tab)`}>
              {labels[platform]}
            </a>
          ))}
          {nativeShare && <button type="button" onClick={share}>More sharing options</button>}
        </div>
      </details>
      <span className="sr-only" role="status">{message}</span>
      {fallback && <input ref={fallbackInput} className="share-copy-fallback" aria-label="Article link to copy" readOnly value={url} />}
    </div>
  );
}
