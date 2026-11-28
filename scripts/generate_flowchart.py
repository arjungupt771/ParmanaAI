"""
Generate High-Resolution Architecture Flowchart for ParmanaAI
"""
import matplotlib.pyplot as plt
import matplotlib.patches as patches

def generate_flowchart(output_path="docs/parmana_flowchart.png"):
    fig, ax = plt.subplots(figsize=(16, 22), dpi=300)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 140)
    ax.axis("off")

    # Color Palette - Professional Medical AI Theme
    c_bg = "#F8FAFC"
    c_primary = "#0F172A"
    c_blue = "#1E40AF"
    c_blue_light = "#EFF6FF"
    c_teal = "#0F766E"
    c_teal_light = "#F0FDFA"
    c_emerald = "#047857"
    c_emerald_light = "#ECFDF5"
    c_amber = "#B45309"
    c_amber_light = "#FFFBEB"
    c_rose = "#BE123C"
    c_rose_light = "#FFF1F2"
    c_purple = "#6D28D9"
    c_purple_light = "#F5F3FF"
    c_indigo = "#4338CA"
    c_indigo_light = "#EEF2FF"
    c_border = "#94A3B8"

    fig.patch.set_facecolor(c_bg)

    def draw_box(x, y, w, h, title, subtitle, details, bg_color, border_color, title_color="#0F172A"):
        # Shadow
        rect_s = patches.FancyBboxPatch((x+0.6, y-0.6), w, h, boxstyle="round,pad=0.6,rounding_size=1.2",
                                       fc="#CBD5E1", ec="none", alpha=0.5, zorder=2)
        ax.add_patch(rect_s)
        # Main box
        rect = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.6,rounding_size=1.2",
                                     fc=bg_color, ec=border_color, lw=1.8, zorder=3)
        ax.add_patch(rect)
        
        # Title
        ax.text(x + w/2, y + h - 1.8, title, ha="center", va="center",
                fontsize=11, fontweight="bold", color=title_color, zorder=4)
        
        # Subtitle
        if subtitle:
            ax.text(x + w/2, y + h - 3.4, subtitle, ha="center", va="center",
                    fontsize=8.5, fontstyle="italic", color="#475569", zorder=4)
        
        # Details
        if details:
            dy = 5.2
            for line in details:
                ax.text(x + 1.8, y + h - dy, line, ha="left", va="center",
                        fontsize=7.8, color="#334155", zorder=4)
                dy += 2.0

    def draw_arrow(x1, y1, x2, y2, label="", color="#475569", style="->", lw=2.0, connectionstyle=None):
        if connectionstyle:
            arrow = patches.FancyArrowPatch((x1, y1), (x2, y2),
                                           arrowstyle=style, mutation_scale=14,
                                           color=color, lw=lw, zorder=5,
                                           connectionstyle=connectionstyle)
        else:
            arrow = patches.FancyArrowPatch((x1, y1), (x2, y2),
                                           arrowstyle=style, mutation_scale=14,
                                           color=color, lw=lw, zorder=5)
        ax.add_patch(arrow)
        if label:
            mid_x = (x1 + x2) / 2
            mid_y = (y1 + y2) / 2
            ax.text(mid_x, mid_y, label, ha="center", va="center",
                    fontsize=8, fontweight="bold", color=color,
                    bbox=dict(boxstyle="round,pad=0.2", fc="#FFFFFF", ec=color, lw=0.8),
                    zorder=6)

    # Header / Title Banner
    ax.text(50, 136, "PARMANA-AI: END-TO-END MULTI-AGENT ARCHITECTURE",
            ha="center", va="center", fontsize=16, fontweight="heavy", color="#0F172A")
    ax.text(50, 133.5, "Deterministic Clinical Hallucination Reduction, Dual Verification & Controlled Abstention Pipeline",
            ha="center", va="center", fontsize=9.5, color="#475569")
    
    line = patches.ConnectionPatch((10, 131.5), (90, 131.5), "data", "data", color="#0F766E", lw=2.5)
    ax.add_patch(line)

    # 1. Inbound Query
    draw_box(30, 122, 40, 7.5,
             "INBOUND CLINICAL QUERY / EHR NOTE",
             "Entry Point: Physician Portal, REST API v1 (/ask, /query)",
             ["* Natural language clinical question or clinical note",
              "* Unstructured patient case summary & dosage inquiries"],
             c_blue_light, c_blue, c_blue)

    # 2. Safety Gate
    draw_box(15, 107, 70, 10,
             "STAGE 1: INPUT SAFETY & HIPAA PRIVACY GATE (backend/safety/)",
             "Deterministic Pre-Flight Security & Regulatory Boundary",
             ["- HIPAA Safe Harbor Scrubber: Regex-based redaction of 18 PHI identifiers (SSN, MRN, DOB, names)",
              "- Acute Emergency Triage: Intercepts STEMI, stroke FAST signs, anaphylaxis -> immediate 911 alert",
              "- Prompt Injection Defense: Neutralizes jailbreaks (DAN, system prompt leaks, override tokens)",
              "- Controlled Domain Filter: Rejects non-medical queries before any computational resource allocation"],
             c_rose_light, c_rose, c_rose)

    draw_arrow(50, 122, 50, 117, lw=2.2)

    # Branch: Emergency / Refusal
    draw_box(74, 93, 23, 8.5,
             "CONTROLLED ABSTENTION",
             "Immediate Fast-Fail Route",
             ["* 911 Referral on Emergency",
              "* Standardized Refusal Response",
              "* 0.000 Hallucination Guarantee"],
             c_amber_light, c_amber, c_amber)

    draw_arrow(75, 107, 85, 101.5, label="Emergency / Injection", color=c_rose,
               connectionstyle="arc3,rad=-0.2")

    # Safe Query Path -> Query Understanding
    draw_arrow(42, 107, 42, 97.5, label="Validated Safe Query", color=c_emerald)

    # 3. Query Understanding Agent
    draw_box(15, 87, 54, 10.5,
             "STAGE 2: QUERY UNDERSTANDING AGENT (multi_agent/query_understanding_agent.py)",
             "Clinical Intent & Semantic Representation Engine",
             ["- Intent Classification: FACTUAL | INFERENTIAL | NUMERICAL | COMPARATIVE",
              "- Medical Entity Recognition: Normalizes diseases, drugs, dosages, and target cohorts",
              "- Acronym Expansion: Resolves ambiguity (T2DM -> Type 2 Diabetes Mellitus, HTN -> Hypertension)",
              "- Ambiguity Detector: Identifies underspecified clinical prompts before search"],
             c_purple_light, c_purple, c_purple)

    # Arrow to Retrieval
    draw_arrow(42, 87, 42, 79, lw=2.2)

    # 4. Hybrid Retrieval Subsystem
    draw_box(10, 64, 80, 15,
             "STAGE 3: ADVANCED HYBRID RETRIEVAL & FUSION (backend/retrieval/)",
             "Reciprocal Rank Fusion (RRF) & Relevance Verification",
             ["1. Dense Vector Search: ChromaDB with all-MiniLM-L6-v2 embeddings (384-dim semantic capture)",
              "2. Sparse Lexical Search: BM25Okapi with clinical tokenization preserving hyphenated drugs & units (mg/dL)",
              "3. Reciprocal Rank Fusion: Non-parametric rank blending: RRF(d) = sum_m [ w_m / (k + rank_m(d)) ], k=60",
              "4. Topic-Mismatch Guard: Drops cross-disease candidate false positives (e.g., drops diabetes chunks for COPD)",
              "5. Candidate Pool Generation: Extracts top-k candidates ensuring exact medical acronyms are not buried"],
             c_teal_light, c_teal, c_teal)

    # Arrow to Evidence Selection & Reranking
    draw_arrow(50, 64, 50, 56, lw=2.2)

    # 5. Evidence Selection & Reranking
    draw_box(12, 43, 76, 13,
             "STAGE 4: EVIDENCE ANALYSIS & RERANKING (backend/reranking/)",
             "Information Density Optimization & Multi-Document Deduplication",
             ["- Quality Assessor: Strips navigation headers, boilerplate disclosures, and low-density text (<50 chars)",
              "- Jaccard Deduplication: Evaluates n-gram similarity; discards redundant chunks where J(c1, c2) > 0.70",
              "- Source Diversity Constraint: Enforces a hard ceiling of max 2 chunks per source document",
              "- Evidence Token Budget: Curates the top 3 high-yield passages to prevent LLM attention dilution",
              "- Abstention Check: If 0 chunks pass relevance thresholds, triggers controlled abstention node"],
             c_indigo_light, c_indigo, c_indigo)

    # Arrow to Generation
    draw_arrow(50, 43, 50, 36.5, lw=2.2)

    # 6. Generation Node
    draw_box(18, 26, 64, 10.5,
             "STAGE 5: EVIDENCE-GROUNDED GENERATION (multi_agent/generation_agent_node.py)",
             "Strictly Constrained Synthesis on Groq LPUs",
             ["- Model: Llama 3.3 70B Versatile hosted on Groq (~300 tokens/sec, low-latency clinical inference)",
              "- Strict System Prompt: Zero temperature (temp=0.0); explicit instructions forbidding extrapolation",
              "- Structured Citation Prompting: Attaches document provenance IDs to all assertions",
              "- Generation Output: Synthesized raw clinical answer pending multi-agent audit"],
             c_blue_light, c_blue, c_blue)

    # Arrow to Verification Node
    draw_arrow(50, 26, 50, 19, lw=2.2)

    # 7. Verification Subsystem (Split into parallel signals)
    draw_box(5, 3.5, 90, 15.5,
             "STAGE 6: DUAL-SIGNAL VERIFICATION & CONFLICT RESOLUTION (backend/agents/)",
             "Decoupled Textual Entailment + Lossless Decimal Numerical Consistency",
             ["A. Atomic Claim Extractor: Splits compound sentences into testable propositions on coordinating conjunctions",
              "B. Signal 1 (Neural NLI): DeBERTa-v3 cross-encoder computes P(entailment), P(neutral), P(contradiction)",
              "C. Signal 2 (Numerical Engine): Lossless Python Decimal normalization (mg, ml, mmHg, %) & dosage inequality checks",
              "D. Clinical Context Matcher: Validates physiological state (fasting vs random glucose) and cohort (pediatric vs adult)",
              "E. Conservative Acceptance Rule: Claim is SUPPORTED iff (NLI == Entailment) AND (Numerical == Consistent)",
              "F. Cross-Document Conflict Aggregator: Detects inter-study contradictions; surfaces both with evidentiary weights"],
             c_emerald_light, c_emerald, c_emerald)

    # Save diagram
    plt.tight_layout()
    plt.savefig(output_path, dpi=300, bbox_inches="tight")
    plt.close()
    print(f"Flowchart successfully generated at: {output_path}")

if __name__ == "__main__":
    generate_flowchart()
