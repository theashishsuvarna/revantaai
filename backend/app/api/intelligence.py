from __future__ import annotations

import json

from fastapi import APIRouter, Depends, Query
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user
from backend.app.db.session import get_db
from backend.app.models import ChatTurn, IntakeSubmission, User
from backend.app.schemas.intelligence import (
    BrandProfileOut,
    ChatTurnOut,
    CompanyQueryRequest,
    CompanyQueryResponse,
    IndiaMacroMetricOut,
    StrategyToolRequest,
    StrategyToolResponse,
    WorkspaceChatRequest,
    WorkspaceToolRequest,
)
from backend.app.services.intelligence_service import (
    build_company_query_response,
    build_conversation_context_query,
    build_tool_response,
    build_workspace_context_query,
    build_workspace_tool_query,
    load_brand_profiles,
    load_macro_metrics,
    resolve_workspace_query,
)

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


@router.get("/brands", response_model=list[BrandProfileOut])
def get_brand_profiles(limit: int = Query(default=8, ge=1, le=50)) -> list[BrandProfileOut]:
    return list(load_brand_profiles())[:limit]


@router.get("/macro", response_model=list[IndiaMacroMetricOut])
def get_macro_reference() -> list[IndiaMacroMetricOut]:
    return list(load_macro_metrics())


@router.post("/query", response_model=CompanyQueryResponse)
def query_company(payload: CompanyQueryRequest) -> CompanyQueryResponse:
    return build_company_query_response(payload.query)


@router.post("/workspace-query", response_model=CompanyQueryResponse)
def query_workspace_company(
    payload: WorkspaceChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CompanyQueryResponse:
    intake = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    company_name = intake.company_name if intake else ""
    goal = intake.notes if intake else ""
    resolved_query = resolve_workspace_query(payload.query, company_name, goal)
    statement = select(ChatTurn).where(ChatTurn.user_id == current_user.id)
    if company_name.strip():
        statement = statement.where(ChatTurn.company_name == company_name.strip())
    statement = statement.order_by(ChatTurn.created_at.asc()).limit(8)
    turns = db.scalars(statement).all()
    recent_turns = [
        {
            "query_text": turn.query_text,
            "response": json.loads(turn.response_json),
        }
        for turn in turns
    ]
    contextual_query = build_conversation_context_query(resolved_query, intake, recent_turns)
    response = build_company_query_response(contextual_query).model_copy(update={"query": payload.query.strip()})

    stored_company = company_name.strip() or (response.matched_brand.brand if response.matched_brand else "Workspace")
    db.add(
        ChatTurn(
            user_id=current_user.id,
            company_name=stored_company,
            query_text=payload.query.strip(),
            resolved_query=resolved_query,
            response_json=json.dumps(response.model_dump(mode="json"), ensure_ascii=True),
        )
    )
    db.commit()
    return response


@router.get("/history/current", response_model=list[ChatTurnOut])
def get_workspace_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ChatTurnOut]:
    intake = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    company_name = (intake.company_name if intake else "").strip()

    statement = select(ChatTurn).where(ChatTurn.user_id == current_user.id)
    if company_name:
        statement = statement.where(ChatTurn.company_name == company_name)
    statement = statement.order_by(ChatTurn.created_at.asc()).limit(100)
    turns = db.scalars(statement).all()

    output: list[ChatTurnOut] = []
    for turn in turns:
        response_data = json.loads(turn.response_json)
        output.append(
            ChatTurnOut(
                id=turn.id,
                company_name=turn.company_name,
                query_text=turn.query_text,
                response=CompanyQueryResponse.model_validate(response_data),
                created_at=turn.created_at.isoformat(),
            )
        )
    return output


@router.delete("/history/current")
def clear_workspace_chat_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    intake = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    company_name = (intake.company_name if intake else "").strip()

    statement = delete(ChatTurn).where(ChatTurn.user_id == current_user.id)
    if company_name:
        statement = statement.where(ChatTurn.company_name == company_name)
    db.execute(statement)
    db.commit()
    return {"message": "Workspace chat history cleared."}


@router.post("/tool", response_model=StrategyToolResponse)
def run_tool(payload: StrategyToolRequest) -> StrategyToolResponse:
    return build_tool_response(payload.tool_slug, payload.query)


@router.post("/workspace-tool", response_model=StrategyToolResponse)
def run_workspace_tool(
    payload: WorkspaceToolRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StrategyToolResponse:
    intake = db.scalar(select(IntakeSubmission).where(IntakeSubmission.user_id == current_user.id))
    contextual_query = build_workspace_tool_query(payload.tool_slug, intake)
    return build_tool_response(payload.tool_slug, contextual_query)
