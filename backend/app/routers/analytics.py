from fastapi import APIRouter, Response
import json
import csv
import io
from app.database import compute_benchmark_stats, list_evaluations
from app.models.schemas import BenchmarkStatsSchema

router = APIRouter(prefix="/analytics", tags=["Analytics & Reporting"])

@router.get("/stats", response_model=BenchmarkStatsSchema)
def get_benchmark_statistics():
    return compute_benchmark_stats()

@router.get("/export/json")
def export_json_report():
    stats = compute_benchmark_stats()
    evals = list_evaluations()
    report = {
        "benchmark_title": "LLM Hallucination & Grounding Evaluation Bench",
        "course": "CSE472 Capstone Project",
        "aggregate_statistics": stats,
        "evaluations": evals
    }
    content = json.dumps(report, indent=2)
    return Response(
        content=content,
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=hallucination_bench_report.json"}
    )

@router.get("/export/csv")
def export_csv_dataset():
    evals = list_evaluations()
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "Evaluation ID", "Question", "Document", "Mode", "Model",
        "Factual Accuracy (%)", "Hallucination Rate (%)", "Citation Coverage (%)",
        "Response Time (ms)", "Total Claims", "Supported", "Unsupported", "Contradicted"
    ])

    for ev in evals:
        for mode_name, res in [
            ("Closed-Book", ev["closed_book"]),
            ("RAG", ev["rag"]),
            ("Citation-Grounded", ev["citation_grounded"])
        ]:
            writer.writerow([
                ev["id"],
                ev["question"],
                ev.get("document_name", ""),
                mode_name,
                res["model_name"],
                res["factual_accuracy"],
                res["hallucination_rate"],
                res["citation_coverage"],
                res["response_time_ms"],
                res["total_claims"],
                res["supported_claims_count"],
                res["unsupported_claims_count"],
                res["contradicted_claims_count"]
            ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=benchmark_evaluations.csv"}
    )
