import Link from "next/link";
import { notFound } from 'next/navigation';

const pageStyle = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: "32px 20px",
  background:
    "radial-gradient(ellipse at 50% 0%, rgba(117, 88, 55, 0.16), transparent 48%), #11100f",
  color: "#f2eee8",
  fontFamily: "Georgia, 'Times New Roman', serif",
} as const;

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  border: "1px solid #45413c",
  borderRadius: 2,
  background: "#171615",
  color: "#f2eee8",
  padding: "13px 14px",
  font: "15px Arial, sans-serif",
  outlineColor: "#c5a77d",
};

export default function labTubuh() {
  return (
     <section aria-labelledby="lab-tubuh" className="py-8" id="lab-tubuh">
            <div className="flex flex-wrap items-center justify-evenly gap-4 border-b border-portfolio-border pb-4">
              <div>
                <p className="mb-2  text-xs tracking-[0.18em] text-portfolio-accent">
                  LAB TUBUH
                </p>
                <h3 className="font-serif text-3xl text-portfolio-text text-center" id="photos-title">
                  501: Under development
                </h3>
                
              </div>
            </div>
      </section>
  )
}
