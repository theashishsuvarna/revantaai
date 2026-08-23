import { ChatTurn, CompanyIntelligenceResponse, IndiaMacroMetric, StrategyToolResponse } from "@/lib/types";

const PUBLIC_API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://127.0.0.1:8000/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${PUBLIC_API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Intelligence API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchIndiaMacroPublic(): Promise<IndiaMacroMetric[]> {
  try {
    return await request<IndiaMacroMetric[]>("/intelligence/macro");
  } catch {
    return [];
  }
}

export async function fetchCompanyIntelligence(query: string): Promise<CompanyIntelligenceResponse> {
  return request<CompanyIntelligenceResponse>("/intelligence/query", {
    method: "POST",
    body: JSON.stringify({ query })
  });
}

export async function fetchWorkspaceChatHistory(token: string): Promise<ChatTurn[]> {
  return request<ChatTurn[]>("/intelligence/history/current", {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export async function clearWorkspaceChatHistory(token: string): Promise<void> {
  await request<{ message: string }>("/intelligence/history/current", {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
}

export async function runWorkspaceChat(token: string, query: string): Promise<CompanyIntelligenceResponse> {
  return request<CompanyIntelligenceResponse>("/intelligence/workspace-query", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ query })
  });
}

export async function runWorkspaceTool(token: string, toolSlug: string): Promise<StrategyToolResponse> {
  return request<StrategyToolResponse>("/intelligence/workspace-tool", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ tool_slug: toolSlug })
  });
}

export async function runStrategyTool(toolSlug: string, query: string): Promise<StrategyToolResponse> {
  return request<StrategyToolResponse>("/intelligence/tool", {
    method: "POST",
    body: JSON.stringify({ tool_slug: toolSlug, query })
  });
}
