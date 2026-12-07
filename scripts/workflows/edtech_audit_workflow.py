"""
Dynamic Multi-Agent Audit Workflow for RailwayPrep PRO (`run_workflow`).
Fans out specialist audits across visual assets, infographic coverage, bundle chunks,
and AI Edge reliability, then aggregates a prioritized report.
"""

phase("Fan-Out Specialist Audits")

audit_specs = [
    {
        "role": "Visual Asset Auditor",
        "type_name": "research",
        "prompt": (
            "Inspect public/images/ and all src/components/*.jsx files in railwayprep-portal. "
            "List every view/section missing crisp EdTech thumbnails or preview covers, "
            "and verify every existing <img> tag has explicit width/height or aspect-ratio."
        ),
    },
    {
        "role": "Infographic Coverage Auditor",
        "type_name": "research",
        "prompt": (
            "Inspect src/data/ncert/diagrams/, src/data/maths/diagrams/, src/data/superCoachingData.js, "
            "src/data/studyGuidesData.js, and src/components/SyllabusView.jsx. "
            "Identify plain-text notes/guides and dense text-box SVGs ready for the 4-archetype InfographicTemplateSVG upgrade."
        ),
    },
    {
        "role": "Bundle & Mobile Perf Auditor",
        "type_name": "research",
        "prompt": (
            "Inspect vite.config.js and dist/assets/ sizes. Flag any JS chunk > 400 KB and pinpoint "
            "static imports causing monolithic chunks."
        ),
    },
    {
        "role": "AI Edge Reliability Auditor",
        "type_name": "research",
        "prompt": (
            "Inspect supabase/functions/_shared/aiWaterfall.ts, supabase/functions/ai-tutor/index.ts, "
            "and .github/workflows/deploy-supabase-functions.yml. Verify provider timeout budgets, "
            "thinking_level settings, and SQL CI sync coverage."
        ),
    },
]

results = await parallel(
    audit_specs,
    lambda s: agent(
        s["prompt"],
        schema={
            "type": "object",
            "properties": {
                "findings": {"type": "array", "items": {"type": "string"}},
                "top_priorities": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["findings", "top_priorities"],
        },
        role=s["role"],
        type_name=s["type_name"],
        model="flash",
    ),
)

phase("Aggregate Audit Matrix")
for spec, res in zip(audit_specs, results):
    log(f"=== {spec['role']} ===")
    for p in res.get("top_priorities", []):
        log(f"  * {p}")

print({"audited_areas": len(results), "results": results})
