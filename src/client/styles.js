/**
 * Stylesheet for settings and conversation tool cards.
 * Strict constraint: use ONLY verified DSH host CSS custom properties and ZERO
 * literal hex/rgb/hsl colors so light/dark host themes always match seamlessly.
 */

export const CSS = `
.fcs_card{gap:8px;display:grid;max-width:100%}
.fcs_header{align-items:center;justify-content:space-between;gap:12px;display:flex;flex-wrap:wrap}
.fcs_title{color:var(--dsw-alias-label-primary);font-weight:500;font-size:13px;line-height:20px}
.fcs_titleEn{color:var(--dsw-alias-label-tertiary);font-weight:400}
.fcs_chip{box-sizing:border-box;border-radius:999px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-interactive-bg-hover);white-space:nowrap;font-size:11px;line-height:18px;padding:1px 8px;border:none}
.fcs_chip[data-tone=ok]{color:var(--dsw-alias-state-success-primary)}
.fcs_chip[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}
.fcs_chip[data-tone=muted]{color:var(--dsw-alias-label-tertiary)}
.fcs_field{gap:6px;display:grid}
.fcs_fieldLabel{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.fcs_inputWrap{position:relative;display:flex;align-items:center}
.fcs_input{box-sizing:border-box;width:100%;border-radius:var(--dsw-radius-sm);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;padding:6px 34px 6px 10px}
.fcs_input:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
.fcs_input::placeholder{color:var(--dsw-alias-label-tertiary)}
.fcs_input:disabled{opacity:.6}
.fcs_eyeBtn{position:absolute;right:6px;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:none;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.fcs_eyeBtn:hover:enabled{color:var(--dsw-alias-label-primary)}
.fcs_eyeBtn:disabled{cursor:default;opacity:.5}
.fcs_actions{align-items:center;gap:8px;display:flex;flex-wrap:wrap;margin-top:2px}
.fcs_button{box-sizing:border-box;border-radius:var(--dsw-radius-sm);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover);border:none;cursor:pointer;font:inherit;font-size:12px;line-height:18px;padding:4px 12px}
.fcs_button:hover:enabled{color:var(--dsw-alias-label-primary)}
.fcs_button:disabled{cursor:default;opacity:.5}
.fcs_primary{color:var(--dsw-alias-label-primary);font-weight:500}
.fcs_danger{color:var(--dsw-alias-state-error-primary)}
.fcs_banner{border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-state-warn-primary);font-size:12px;line-height:1.5;padding:6px 10px}
.fcs_banner[data-tone=error]{color:var(--dsw-alias-state-error-primary);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.fcs_notice{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);word-break:break-word}
.fcs_notice[data-tone=ok]{color:var(--dsw-alias-state-success-primary)}
.fcs_notice[data-tone=error]{color:var(--dsw-alias-state-error-primary)}
.fcs_hint{color:var(--dsw-alias-label-tertiary);margin:0;font-size:11px;line-height:1.6}
.fcs_meta{color:var(--dsw-alias-label-tertiary);margin:0;font-size:11px;line-height:1.6;word-break:break-all}
.fct_root{display:flex;flex-direction:column}
.fct_visuallyHidden{clip:rect(0 0 0 0);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}
.fct_disclosure{display:flex;flex-direction:column;width:100%;min-width:0}
.fct_headRow{display:flex;align-items:center;min-width:0}
.fct_row{flex:1 1 auto;position:relative;overflow:hidden;display:flex;align-items:center;height:calc(24px + var(--dsh-content-font-delta,0px));min-width:0;color:var(--dsw-alias-label-tertiary);transition:color .1s ease}
.fct_row[data-expandable]{cursor:pointer}
.fct_row:hover{color:var(--dsw-alias-label-secondary)}
.fct_leading{position:relative;flex:none;width:calc(16px + var(--dsh-content-font-delta,0px));height:calc(16px + var(--dsh-content-font-delta,0px));display:inline-flex;align-items:center;justify-content:center;margin-right:6px;padding:0;border:none;background:none;color:inherit}
.fct_leading svg:not([data-state]){width:calc(14px + var(--dsh-content-font-delta,0px));height:calc(14px + var(--dsh-content-font-delta,0px))}
.fct_iconIdle{display:inline-flex;opacity:1;transition:opacity .1s ease}
.fct_chevronHover{position:absolute;inset:0;margin:auto;opacity:0;transition:opacity .1s ease}
.fct_row:hover .fct_iconIdle{opacity:0}
.fct_row:hover .fct_chevronHover{opacity:1}
.fct_headTitle{flex:none;font-weight:400;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));color:inherit}
.fct_sep{background:var(--dsw-alias-label-caption);border-radius:1px;flex:none;display:block;width:2px;height:2px;margin:0 8px}
.fct_headSummary{text-overflow:ellipsis;white-space:nowrap;min-width:0;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));flex:auto;overflow:hidden}
.fct_headSuffix{white-space:nowrap;font-size:var(--dsh-content-font-size-secondary,13px);line-height:calc(24px + var(--dsh-content-font-delta,0px));flex:none;margin-left:4px}
.fct_errorSummary{color:var(--dsw-alias-state-error-primary)}.fct_stoppedSummary{color:var(--dsw-alias-state-warn-label)}
.fct_shimmer{position:relative;display:inline-grid;width:max-content;max-width:100%;min-width:0;vertical-align:top;color:inherit}
.fct_shimmerContent{display:flex;align-items:center;min-width:0}
.fct_shimmerText{color:inherit}
.fct_shimmerText[data-shimmer-text]:after{content:attr(data-shimmer-text)}
.fct_shimmerDecoration{position:absolute;inset:0;overflow:clip;pointer-events:none;user-select:none}
.fct_shimmerSweep{position:absolute;inset:0;overflow:hidden;color:var(--dsw-alias-label-shimmer);mask-image:linear-gradient(105deg,transparent 0%,black 40% 60%,transparent 100%);transform:translate(-100%);animation:fct-sweep 1.5s steps(48,end) .3s infinite}
.fct_shimmerSweep *{color:inherit!important}
.fct_shimmerSweep [data-shimmer-decoration]{background:currentColor}
.fct_shimmerHighlight{width:100%;height:100%;transform:translate(100%);animation:fct-highlight 1.5s steps(48,end) .3s infinite}
@keyframes fct-sweep{0%{transform:translate(-100%)}66.6667%,to{transform:translate(100%)}}
@keyframes fct-highlight{0%{transform:translate(100%)}66.6667%,to{transform:translate(-100%)}}
@media(prefers-reduced-motion:reduce){.fct_row,.fct_inspectFallback{transition:none}.fct_shimmerDecoration{display:none}.fct_shimmerSweep,.fct_shimmerHighlight{animation:none}}
.fct_bodyWrap{flex-direction:column;display:flex;min-width:0}
.fct_detailsCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-markdown-code-block);color:var(--dsw-alias-label-secondary);font:var(--dsw-font-xs-13);margin:4px 0 4px 4px;overflow:hidden}
.fct_detailsList{max-height:360px;margin:0;padding:0;list-style:none;overflow-y:auto}
.fct_detailsItem{margin:0;padding:10px 14px}
.fct_detailsItem+.fct_detailsItem{border-top:.5px solid var(--dsw-alias-border-l2)}
.fct_detailsHeading{flex-wrap:wrap;align-items:baseline;gap:8px;display:flex}
.fct_detailsText{white-space:pre-wrap;overflow-wrap:anywhere;flex:1;min-width:0;color:var(--dsw-alias-label-primary)}
.fct_detailsFields{margin:0}
.fct_detailsHeading+.fct_detailsFields{margin-top:6px}
.fct_detailsField{grid-template-columns:6.5em minmax(0,1fr);gap:12px;display:grid}
.fct_detailsField+.fct_detailsField{margin-top:4px}
.fct_detailsField dt{color:var(--dsw-alias-label-caption)}
.fct_detailsField dd{white-space:pre-wrap;overflow-wrap:anywhere;margin:0}
.fct_detailsSubtitle{color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere;margin-top:3px;font-size:12px}
.fct_detailsDescription{color:var(--dsw-alias-label-caption);white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 0}
.fct_detailsBadge{color:var(--dsw-alias-label-caption);flex:none;align-items:center;gap:5px;font-size:12px;display:inline-flex}
.fct_detailsBadge:before{content:"";corner-shape:round;background:currentColor;border-radius:50%;width:5px;height:5px}
.fct_detailsBadge[data-tone=info]{color:var(--dsw-alias-state-business-primary)}
.fct_detailsBadge[data-tone=success]{color:var(--dsw-alias-state-success-primary)}
.fct_detailsBadge[data-tone=warning]{color:var(--dsw-alias-state-warn-primary)}
.fct_detailsBadge[data-tone=error]{color:var(--dsw-alias-state-error-primary)}
.fct_detailsPath{min-width:0;color:inherit;font:inherit;text-align:start;overflow-wrap:anywhere;cursor:pointer;background:0 0;border:none;flex:1;padding:0}
.fct_detailsPath:hover{text-decoration:underline}
.fct_detailsPath:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:3px}
.fct_sectionGroup{display:flex;flex-direction:column;gap:8px}
.fct_subItem{padding-top:6px;border-top:.5px dashed var(--dsw-alias-border-l2)}
.fct_inspectFallback{display:inline-flex;align-self:flex-start;align-items:center;gap:4px;margin:4px 0 2px 4px;padding:2px 8px;border:.5px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);font:inherit;font-size:11px;line-height:16px;cursor:pointer;transition:opacity 100ms ease}
@media(hover:hover){.fct_root[data-inspect-scope]:not(:hover) .fct_inspectFallback:not(:focus-visible){opacity:0}.fct_inspectFallback:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}
.fct_inspectFallback:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.fct_ioCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-markdown-code-block);font:var(--dsw-font-markdown-code-block-small);flex-direction:column;margin:4px 0 4px 4px;display:flex}
.fct_ioSection{grid-template-columns:max-content 1fr;align-items:baseline;column-gap:14px;max-height:150px;padding:12px 16px;display:grid;overflow-y:auto}
.fct_ioSection::-webkit-scrollbar-thumb{border-radius:var(--dsw-radius-sm);background-clip:padding-box;border:2px solid transparent}
.fct_ioSection::-webkit-scrollbar-track{margin:6px 0}
.fct_ioLabel{color:var(--dsw-alias-label-caption);align-self:start;position:sticky;top:0}
.fct_ioText{white-space:pre-wrap;word-break:break-word;min-width:0;color:var(--dsw-alias-label-secondary)}
.fct_ioText[data-error]{color:var(--dsw-alias-state-error-primary)}
.fct_mono{font-family:var(--ds-font-family-code)}
.fct_note{white-space:pre-wrap;overflow-wrap:anywhere;font:var(--dsw-font-xs-13);color:var(--dsw-alias-label-tertiary);margin:4px 0 4px 4px}
.fct_note[data-tone=warn]{color:var(--dsw-alias-state-warn-primary)}
.fct_pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--ds-font-family-code);font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);padding:8px 10px;margin:6px 0 0;max-height:240px;overflow:auto}
`;
