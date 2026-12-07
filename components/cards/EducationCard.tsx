"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Expand, X } from "lucide-react";

import type { EducationCertificate, EducationItem } from "@/data/education";

export function EducationCard({
  schoolName,
  subHeader,
  duration,
  grade,
  desc,
  descBullets,
  certificates,
}: EducationItem) {
  const [selectedCert, setSelectedCert] = useState<EducationCertificate | null>(
    null,
  );

  useEffect(() => {
    if (!selectedCert) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCert(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCert]);

  return (
    <>
      <article className="border border-terminal-border bg-terminal-surface p-6 transition-colors duration-300 hover:border-terminal-signal">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h3 className="font-mono text-xl font-bold uppercase text-terminal-text">
              {schoolName}
            </h3>
            <p className="mt-2 text-sm text-terminal-soft">{subHeader}</p>
          </div>
          {grade ? (
            <span className="w-fit border border-terminal-signal px-2 py-0.5 font-body text-xs uppercase text-terminal-signal">
              {grade}
            </span>
          ) : null}
        </div>
        <p className="mt-3 font-mono text-xs uppercase tracking-widest text-terminal-amber">
          {duration}
        </p>
        {desc || descBullets?.length ? (
          <div className="mt-4 border-l-2 border-terminal-signal pl-4 text-sm text-terminal-soft">
            {desc ? <p>{desc}</p> : null}
            {descBullets?.length ? (
              <ul className="mt-3 space-y-1">
                {descBullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2">
                    <span className="text-terminal-signal">-</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        {certificates?.length ? (
          <div
            className={`mt-5 grid gap-4 border-t border-terminal-border pt-5 ${
              certificates.length > 1 ? "sm:grid-cols-2" : "max-w-md"
            }`}
          >
            {certificates.map((cert) => (
              <button
                key={cert.image}
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="group flex flex-col border border-terminal-border bg-terminal-bg text-left transition-colors hover:border-terminal-signal"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-terminal-border bg-black">
                  <Image
                    src={cert.image}
                    alt={`${cert.title} certificate by ${cert.issuer}`}
                    fill
                    className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                    sizes="(min-width: 768px) 420px, 100vw"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold uppercase text-terminal-text">
                      {cert.title}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-terminal-dim">
                      {cert.issuer}
                      {cert.issued ? ` • ${cert.issued}` : ""}
                      {cert.credentialId ? ` • ID: ${cert.credentialId}` : ""}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 border border-terminal-border px-2 py-1 font-mono text-[10px] uppercase text-terminal-signal group-hover:border-terminal-signal">
                    <Expand size={12} aria-hidden />
                    VIEW
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </article>

      {selectedCert ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedCert.title} certificate preview`}
          onClick={() => setSelectedCert(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-4xl border border-terminal-signal bg-terminal-bg p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-b border-terminal-border pb-3">
              <div>
                <p className="font-mono text-sm font-bold uppercase text-terminal-text">
                  {selectedCert.title}
                </p>
                <p className="font-mono text-xs text-terminal-dim">
                  {selectedCert.issuer}
                  {selectedCert.issued ? ` • ${selectedCert.issued}` : ""}
                  {selectedCert.credentialId
                    ? ` • ID: ${selectedCert.credentialId}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close certificate preview"
                onClick={() => setSelectedCert(null)}
                className="flex h-8 w-8 items-center justify-center border border-terminal-border text-terminal-dim transition-colors hover:border-terminal-signal hover:text-terminal-signal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="relative aspect-[4/3] w-full bg-black">
              <Image
                src={selectedCert.image}
                alt={`${selectedCert.title} certificate by ${selectedCert.issuer}`}
                fill
                className="object-contain"
                sizes="(min-width: 1024px) 896px, 100vw"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
