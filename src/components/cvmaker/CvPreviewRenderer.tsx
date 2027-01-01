"use client";

import React from "react";
import {
  type CvData,
  type CvBlock,
  type EducationItem,
  A4_WIDTH_PX,
  A4_HEIGHT_PX,
  getBlockMarginTop,
  hasText,
} from "@/src/lib/cvmaker_data";

interface CvPreviewRendererProps {
  cv: CvData;
  L: Record<string, string>;
  accent: string;
  isModern: boolean;
  activeMode: "edit" | "preview";
  setActiveMode: React.Dispatch<React.SetStateAction<"edit" | "preview">>;
  cvBlocks: CvBlock[];
  blockMap: Map<string, CvBlock>;
  effectivePages: string[][];
  previewScale: number;
  previewWrapperRef: React.RefObject<HTMLDivElement | null>;
  measureContainerRef: React.RefObject<HTMLDivElement | null>;
  printPageRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  showDegreeCol: boolean;
  showSubjectCol: boolean;
  showInstCol: boolean;
  showBoardCol: boolean;
  showResultCol: boolean;
  showYearCol: boolean;
  getColWidth: (col: "degree" | "subject" | "institution" | "board" | "result" | "year") => string;
}

export default function CvPreviewRenderer({
  cv,
  L,
  accent,
  isModern,
  activeMode,
  setActiveMode,
  cvBlocks,
  blockMap,
  effectivePages,
  previewScale,
  previewWrapperRef,
  measureContainerRef,
  printPageRefs,
  showDegreeCol,
  showSubjectCol,
  showInstCol,
  showBoardCol,
  showResultCol,
  showYearCol,
  getColWidth,
}: CvPreviewRendererProps) {
  const renderHeaderBlock = (measureId?: string) => {
    const contactParts = [
      hasText(cv.phone) ? `📞 ${cv.phone.trim()}` : "",
      hasText(cv.email) ? `✉️ ${cv.email.trim()}` : "",
      hasText(cv.website) ? `🔗 ${cv.website.trim()}` : "",
    ].filter(Boolean);

    const addressLine = hasText(cv.presentAddress)
      ? cv.presentAddress.trim()
      : hasText(cv.permanentAddress)
      ? cv.permanentAddress.trim()
      : "";

    return (
      <div
        data-measure-id={measureId}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "24px",
          backgroundColor: isModern ? accent : "transparent",
          color: isModern ? "#ffffff" : "#0f172a",
          padding: isModern ? "32px 44px 26px 44px" : "0px 0px 16px 0px",
          borderBottom: isModern ? "none" : `2.5px solid ${accent}`,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              fontSize: "27px",
              fontWeight: 800,
              margin: "0 0 4px 0",
              color: isModern ? "#ffffff" : accent,
              letterSpacing: "-0.01em",
              lineHeight: 1.2,
              wordBreak: "break-word",
            }}
          >
            {hasText(cv.fullName)
              ? cv.fullName.trim()
              : cv.language === "bn"
              ? "আপনার পূর্ণ নাম"
              : "YOUR FULL NAME"}
          </h1>

          {hasText(cv.headline) && (
            <div
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: isModern ? "#e2e8f0" : "#475569",
                marginBottom: "8px",
              }}
            >
              {cv.headline.trim()}
            </div>
          )}

          {contactParts.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 16px",
                fontSize: "12.5px",
                fontWeight: 600,
                color: isModern ? "#f8fafc" : "#334155",
                marginTop: "6px",
              }}
            >
              {contactParts.map((part, i) => (
                <span key={i}>{part}</span>
              ))}
            </div>
          )}

          {hasText(addressLine) && (
            <div
              style={{
                fontSize: "12.5px",
                fontWeight: 500,
                color: isModern ? "#e2e8f0" : "#475569",
                marginTop: "5px",
              }}
            >
              📍 {addressLine}
            </div>
          )}
        </div>

        {/* PASSPORT SIZE PHOTO (35mm x 45mm ratio -> 108px x 138px) */}
        {cv.showPhoto && (
          <div
            style={{
              width: "108px",
              height: "138px",
              flexShrink: 0,
              borderRadius: "6px",
              border: hasText(cv.photoDataUrl)
                ? `2px solid ${isModern ? "#ffffff" : accent}`
                : isModern
                ? "1.5px dashed #cbd5e1"
                : "1.5px solid #94a3b8",
              backgroundColor: "#ffffff",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {hasText(cv.photoDataUrl) ? (
              <img
                src={cv.photoDataUrl}
                alt="Passport Photo"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: "#ffffff",
                }}
              />
            )}
          </div>
        )}
      </div>
    );
  };

  const renderEduColGroup = () => (
    <colgroup>
      {showDegreeCol && <col style={{ width: getColWidth("degree") }} />}
      {showSubjectCol && <col style={{ width: getColWidth("subject") }} />}
      {showInstCol && <col style={{ width: getColWidth("institution") }} />}
      {showBoardCol && <col style={{ width: getColWidth("board") }} />}
      {showResultCol && <col style={{ width: getColWidth("result") }} />}
      {showYearCol && <col style={{ width: getColWidth("year") }} />}
    </colgroup>
  );

  const renderEduTheadRow = (measureId?: string) => (
    <tr data-measure-id={measureId} style={{ backgroundColor: "#f1f5f9", color: "#0f172a" }}>
      {showDegreeCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "left",
            fontWeight: 800,
          }}
        >
          {L.degree}
        </th>
      )}
      {showSubjectCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "left",
            fontWeight: 800,
          }}
        >
          {L.subject}
        </th>
      )}
      {showInstCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "left",
            fontWeight: 800,
          }}
        >
          {L.institution}
        </th>
      )}
      {showBoardCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "left",
            fontWeight: 800,
          }}
        >
          {L.board}
        </th>
      )}
      {showResultCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "left",
            fontWeight: 800,
          }}
        >
          {L.result}
        </th>
      )}
      {showYearCol && (
        <th
          style={{
            border: "1px solid #cbd5e1",
            padding: "7px 8px",
            textAlign: "center",
            fontWeight: 800,
          }}
        >
          {L.year}
        </th>
      )}
    </tr>
  );

  const renderEduDataRow = (edu: EducationItem, measureId?: string) => (
    <tr key={edu.id} data-measure-id={measureId}>
      {showDegreeCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px", fontWeight: 700 }}>
          {edu.degree.trim()}
        </td>
      )}
      {showSubjectCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px" }}>{edu.subject.trim()}</td>
      )}
      {showInstCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px" }}>
          {edu.institution.trim()}
        </td>
      )}
      {showBoardCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px" }}>{edu.board.trim()}</td>
      )}
      {showResultCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px", fontWeight: 600 }}>
          {edu.result.trim()}
        </td>
      )}
      {showYearCol && (
        <td style={{ border: "1px solid #cbd5e1", padding: "7px 8px", textAlign: "center" }}>
          {edu.passingYear.trim()}
        </td>
      )}
    </tr>
  );

  const renderSingleNonTableBlock = (
    block: CvBlock,
    marginTop: number,
    isMeasure: boolean
  ): React.ReactNode => {
    const mid = isMeasure ? block.id : undefined;

    switch (block.kind) {
      case "header":
        return <React.Fragment key={block.id}>{renderHeaderBlock(mid)}</React.Fragment>;

      case "sectionTitle":
        return (
          <div
            key={block.id}
            data-measure-id={mid}
            style={{
              marginTop: `${marginTop}px`,
              fontSize: "13.5px",
              fontWeight: 800,
              color: accent,
              borderBottom: "1.5px solid #cbd5e1",
              paddingBottom: "4px",
              letterSpacing: "0.03em",
            }}
          >
            {block.title}
          </div>
        );

      case "paragraph":
        return (
          <p
            key={block.id}
            data-measure-id={mid}
            style={{
              margin: `${marginTop}px 0px 0px 0px`,
              fontSize: "12.5px",
              color: "#334155",
              lineHeight: 1.6,
              textAlign: block.justify ? "justify" : "left",
              whiteSpace: "pre-line",
            }}
          >
            {block.text}
          </p>
        );

      case "experienceItem": {
        const exp = block.exp;
        return (
          <div
            key={block.id}
            data-measure-id={mid}
            style={{ marginTop: `${marginTop}px`, fontSize: "12.5px", color: "#334155" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontWeight: 800, color: "#0f172a", fontSize: "13px" }}>
                {[exp.role.trim(), exp.company.trim()].filter(Boolean).join(" — ")}
              </span>
              {hasText(exp.duration) && (
                <span style={{ fontWeight: 700, color: accent, fontSize: "12px" }}>
                  {exp.duration.trim()}
                </span>
              )}
            </div>
            {hasText(exp.location) && (
              <div style={{ fontSize: "11.5px", color: "#64748b", fontWeight: 600 }}>
                {exp.location.trim()}
              </div>
            )}
            {hasText(exp.details) && (
              <div
                style={{
                  marginTop: "3px",
                  fontSize: "12px",
                  color: "#334155",
                  lineHeight: 1.55,
                  whiteSpace: "pre-line",
                }}
              >
                {exp.details.trim()}
              </div>
            )}
          </div>
        );
      }

      case "skillRow":
        return (
          <div
            key={block.id}
            data-measure-id={mid}
            style={{ marginTop: `${marginTop}px`, fontSize: "12.5px", color: "#334155" }}
          >
            <strong style={{ color: "#0f172a" }}>{block.label}: </strong>
            <span>{block.value}</span>
          </div>
        );

      case "trainingItem": {
        const t = block.trn;
        return (
          <div
            key={block.id}
            data-measure-id={mid}
            style={{
              marginTop: `${marginTop}px`,
              display: "flex",
              justifyContent: "space-between",
              gap: "12px",
              fontSize: "12.5px",
              color: "#334155",
            }}
          >
            <div>
              <strong style={{ color: "#0f172a" }}>{t.title.trim()}</strong>
              {hasText(t.institute) && <span> — {t.institute.trim()}</span>}
            </div>
            {hasText(t.duration) && (
              <span style={{ fontWeight: 700, color: accent, flexShrink: 0 }}>
                {t.duration.trim()}
              </span>
            )}
          </div>
        );
      }

      case "refPair":
        return (
          <div
            key={block.id}
            data-measure-id={mid}
            style={{
              marginTop: `${marginTop}px`,
              display: "grid",
              gridTemplateColumns: block.twoCols ? "repeat(2, minmax(0, 1fr))" : "1fr",
              gap: "16px",
              fontSize: "12px",
              color: "#334155",
            }}
          >
            {block.refs.map((ref) => (
              <div
                key={ref.id}
                style={{
                  padding: "10px 12px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  backgroundColor: "#f8fafc",
                }}
              >
                {hasText(ref.name) && (
                  <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "13px" }}>
                    {ref.name.trim()}
                  </div>
                )}
                {hasText(ref.designation) && <div>{ref.designation.trim()}</div>}
                {hasText(ref.organization) && <div>{ref.organization.trim()}</div>}
                {hasText(ref.phone) && <div>Phone: {ref.phone.trim()}</div>}
                {hasText(ref.email) && <div>Email: {ref.email.trim()}</div>}
              </div>
            ))}
          </div>
        );

      case "declarationFooter":
        return (
          <div key={block.id} data-measure-id={mid} style={{ marginTop: `${marginTop}px` }}>
            {hasText(cv.declarationText) && (
              <>
                <div
                  style={{
                    fontSize: "13.5px",
                    fontWeight: 800,
                    color: accent,
                    borderBottom: "1.5px solid #cbd5e1",
                    paddingBottom: "4px",
                    marginBottom: "8px",
                    letterSpacing: "0.03em",
                  }}
                >
                  {L.declaration}
                </div>
                <p
                  style={{
                    margin: "0 0 22px 0",
                    fontSize: "12px",
                    color: "#334155",
                    lineHeight: 1.6,
                  }}
                >
                  {cv.declarationText.trim()}
                </p>
              </>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                paddingTop: "10px",
                fontSize: "12px",
                color: "#0f172a",
              }}
            >
              <div>
                {hasText(cv.signatureDate) && (
                  <div style={{ fontWeight: 600 }}>
                    {L.date}: {cv.signatureDate.trim()}
                  </div>
                )}
              </div>
              {(hasText(cv.signatureName) || hasText(cv.fullName)) && (
                <div style={{ textAlign: "center", minWidth: "170px" }}>
                  <div
                    style={{
                      borderTop: "1.5px solid #334155",
                      paddingTop: "4px",
                      fontWeight: 800,
                    }}
                  >
                    {hasText(cv.signatureName) ? cv.signatureName.trim() : cv.fullName.trim()}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748b" }}>{L.signature}</div>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Renders a sequence of blocks onto a page (or measurement sheet), grouping table rows cleanly
  const renderBlockSequence = (blocksToRender: CvBlock[], isMeasure: boolean) => {
    const elements: React.ReactNode[] = [];
    let idx = 0;

    while (idx < blocksToRender.length) {
      const curr = blocksToRender[idx];
      const prev = idx > 0 ? blocksToRender[idx - 1] : null;
      const mt = getBlockMarginTop(prev?.kind || null, curr.kind);

      // Group Education table header + rows together into one <table>
      if (curr.kind === "eduThead" || curr.kind === "eduRow") {
        let includeThead = curr.kind === "eduThead";
        const rows: CvBlock[] = [];
        let j = idx;
        if (curr.kind === "eduThead") {
          j++;
        } else {
          // Education rows continuing onto page 2+ automatically show repeated table header
          includeThead = true;
        }
        while (j < blocksToRender.length && blocksToRender[j].kind === "eduRow") {
          rows.push(blocksToRender[j]);
          j++;
        }
        elements.push(
          <table
            key={`edu-table-${curr.id}`}
            style={{
              width: "100%",
              tableLayout: "fixed",
              borderCollapse: "collapse",
              fontSize: "12px",
              color: "#1e293b",
              marginTop: `${prev ? getBlockMarginTop(prev.kind, curr.kind) : 0}px`,
            }}
          >
            {renderEduColGroup()}
            {includeThead && (
              <thead>{renderEduTheadRow(isMeasure ? "edu-thead" : undefined)}</thead>
            )}
            <tbody>
              {rows.map((r) =>
                r.kind === "eduRow"
                  ? renderEduDataRow(r.edu, isMeasure ? r.id : undefined)
                  : null
              )}
            </tbody>
          </table>
        );
        idx = j;
        continue;
      }

      // Group consecutive Personal Info rows together into one aligned <table>
      if (curr.kind === "personalRow") {
        const rows: CvBlock[] = [];
        let j = idx;
        while (j < blocksToRender.length && blocksToRender[j].kind === "personalRow") {
          rows.push(blocksToRender[j]);
          j++;
        }
        elements.push(
          <table
            key={`pers-table-${curr.id}`}
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12.5px",
              marginTop: `${mt}px`,
            }}
          >
            <tbody>
              {rows.map((r) =>
                r.kind === "personalRow" ? (
                  <tr key={r.id} data-measure-id={isMeasure ? r.id : undefined}>
                    <td
                      style={{
                        width: "185px",
                        padding: "3px 8px 3px 0px",
                        fontWeight: 700,
                        color: "#0f172a",
                        verticalAlign: "top",
                      }}
                    >
                      {r.label}
                    </td>
                    <td
                      style={{
                        width: "14px",
                        padding: "3px 4px",
                        fontWeight: 700,
                        color: "#475569",
                        verticalAlign: "top",
                      }}
                    >
                      :
                    </td>
                    <td
                      style={{
                        padding: "3px 0px",
                        color: "#334155",
                        verticalAlign: "top",
                      }}
                    >
                      {r.value}
                    </td>
                  </tr>
                ) : null
              )}
            </tbody>
          </table>
        );
        idx = j;
        continue;
      }

      elements.push(renderSingleNonTableBlock(curr, mt, isMeasure));
      idx++;
    }

    return elements;
  };

  // Renders an exact A4 page (794px x 1123px) for either Live Preview or Offscreen PDF capture
  const renderSingleA4Page = (
    pageBlockIds: string[],
    pageIndex: number,
    isPrintTarget: boolean
  ) => {
    const pageBlocks = pageBlockIds
      .map((id) => blockMap.get(id))
      .filter((b): b is CvBlock => Boolean(b));

    const hasModernHeaderOnThisPage =
      isModern && pageIndex === 0 && pageBlocks[0]?.kind === "header";
    const headerBlock = hasModernHeaderOnThisPage ? pageBlocks[0] : null;
    const bodyBlocks = hasModernHeaderOnThisPage ? pageBlocks.slice(1) : pageBlocks;

    return (
      <div
        key={`a4-page-${pageIndex}-${isPrintTarget ? "print" : "prev"}`}
        ref={
          isPrintTarget
            ? (el) => {
                printPageRefs.current[pageIndex] = el;
              }
            : undefined
        }
        style={{
          width: `${A4_WIDTH_PX}px`,
          minHeight: `${A4_HEIGHT_PX}px`,
          backgroundColor: "#ffffff",
          color: "#1e293b",
          fontFamily:
            "'BanglaAnekDigits', var(--font-poppins), 'Poppins', var(--font-hind-siliguri), 'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif",
          boxSizing: "border-box",
          padding: hasModernHeaderOnThisPage ? "0px 0px 36px 0px" : "38px 44px",
          lineHeight: 1.5,
        }}
      >
        {headerBlock && renderHeaderBlock()}
        <div
          style={{
            padding: hasModernHeaderOnThisPage ? "20px 44px 0px 44px" : "0px",
          }}
        >
          {renderBlockSequence(bodyBlocks, false)}
        </div>
      </div>
    );
  };

  return (
    <>
      {activeMode === "preview" && (
        <div className="space-y-3">
          <div className="bg-purple-50/80 border border-purple-200/80 rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-purple-900">
                📄 আপনার সিভির লাইভ A4 প্রিভিউ
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-black">
                মোট {effectivePages.length}টি পৃষ্ঠা (A4)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveMode("edit")}
              className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-purple-700 text-[11px] font-black cursor-pointer"
            >
              ✏️ তথ্য এডিট করুন
            </button>
          </div>

          <div
            ref={previewWrapperRef}
            className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-200/80 p-2 sm:p-4 flex flex-col items-center gap-5"
          >
            {effectivePages.map((pageIds, pageIdx) => (
              <div key={`preview-sheet-${pageIdx}`} className="flex flex-col items-center gap-1.5">
                {effectivePages.length > 1 && (
                  <div className="px-3 py-1 rounded-full bg-slate-800/90 text-white text-[10.5px] font-black shadow-xs">
                    পৃষ্ঠা {pageIdx + 1} / {effectivePages.length} (A4)
                  </div>
                )}
                <div
                  style={{
                    width: `${A4_WIDTH_PX * previewScale}px`,
                    minHeight: `${A4_HEIGHT_PX * previewScale}px`,
                    overflow: "hidden",
                    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.16)",
                    backgroundColor: "#ffffff",
                    borderRadius: "4px",
                  }}
                >
                  <div
                    style={{
                      transform: `scale(${previewScale})`,
                      transformOrigin: "top left",
                      width: `${A4_WIDTH_PX}px`,
                    }}
                  >
                    {renderSingleA4Page(pageIds, pageIdx, false)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* OFFSCREEN BLOCK MEASUREMENT SHEET (FOR EXACT PAGINATION)  */}
      {/* ========================================================= */}
      <div
        aria-hidden="true"
        ref={measureContainerRef}
        style={{
          position: "fixed",
          left: "-12000px",
          top: "0px",
          width: `${A4_WIDTH_PX}px`,
          backgroundColor: "#ffffff",
          color: "#1e293b",
          fontFamily:
            "'BanglaAnekDigits', var(--font-poppins), 'Poppins', var(--font-hind-siliguri), 'Hind Siliguri', 'Noto Sans Bengali', system-ui, -apple-system, sans-serif",
          boxSizing: "border-box",
          padding: isModern ? "0px 0px 36px 0px" : "38px 44px",
          lineHeight: 1.5,
          pointerEvents: "none",
          zIndex: -2,
        }}
      >
        {isModern ? (
          <>
            {renderHeaderBlock("header")}
            <div style={{ padding: "20px 44px 0px 44px" }}>
              {renderBlockSequence(cvBlocks.slice(1), true)}
            </div>
          </>
        ) : (
          renderBlockSequence(cvBlocks, true)
        )}
      </div>

      {/* ========================================================= */}
      {/* DEDICATED OFFSCREEN A4 PAGES FOR PDF EXPORT               */}
      {/* ========================================================= */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-12000px",
          top: "0px",
          width: `${A4_WIDTH_PX}px`,
          pointerEvents: "none",
          opacity: 1,
          zIndex: -1,
        }}
      >
        {effectivePages.map((pageIds, pageIdx) =>
          renderSingleA4Page(pageIds, pageIdx, true)
        )}
      </div>
    </>
  );
}
