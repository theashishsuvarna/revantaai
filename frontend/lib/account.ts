import { SessionUser, Subscription } from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000/api/v1";

type AuthResponse = {
  token: {
    access_token: string;
    token_type: string;
  };
  user: {
    id: number;
    email: string;
    full_name: string;
    auto_order_enabled: boolean;
  };
};

type SubscriptionActivatePayload = {
  plan_id: string;
  plan_name: string;
  cycle: "monthly" | "yearly";
  duration_months: number;
  base_amount: number;
  gst_amount: number;
  total_amount: number;
  coupon_code?: string | null;
  discount_amount?: number | null;
  company_name: string;
  utr: string;
  auto_debit_enabled: boolean;
  auto_debit_day: number;
  upi_id: string;
};

type SubscriptionActionResponse = {
  message: string;
  subscription: Subscription;
};

async function parseError(response: Response): Promise<never> {
  try {
    const data = (await response.json()) as { detail?: string };
    throw new Error(data.detail || `Request failed: ${response.status}`);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Request failed: ${response.status}`);
  }
}

function normalizeSubscription(subscription: Subscription): Subscription {
  return {
    ...subscription,
    base_amount: Number(subscription.base_amount),
    gst_amount: Number(subscription.gst_amount),
    total_amount: Number(subscription.total_amount),
    discount_amount: subscription.discount_amount === null ? null : Number(subscription.discount_amount)
  };
}

export async function signupAuth(payload: {
  email: string;
  password: string;
  full_name: string;
  company_name: string;
  company_goal: string;
}): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    cache: "no-store",
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return parseError(response);
  }

  return response.json() as Promise<AuthResponse>;
}

export async function fetchCurrentSubscription(token?: string): Promise<Subscription | null> {
  if (!token) {
    return null;
  }

  const response = await fetch(`${API_BASE}/subscriptions/current`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    return null;
  }

  const subscription = (await response.json()) as Subscription | null;
  if (!subscription) {
    return null;
  }

  return normalizeSubscription(subscription);
}

export async function activateSubscription(token: string, payload: SubscriptionActivatePayload): Promise<Subscription> {
  const response = await fetch(`${API_BASE}/subscriptions/activate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    cache: "no-store",
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return parseError(response);
  }

  const result = (await response.json()) as SubscriptionActionResponse;
  return normalizeSubscription(result.subscription);
}

export async function updateAutoDebit(token: string, payload: { enabled: boolean; day: number }): Promise<Subscription> {
  const response = await fetch(`${API_BASE}/subscriptions/auto-debit`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    cache: "no-store",
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return parseError(response);
  }

  const result = (await response.json()) as SubscriptionActionResponse;
  return normalizeSubscription(result.subscription);
}

export function toSessionUser(data: AuthResponse): SessionUser {
  return {
    token: data.token.access_token,
    email: data.user.email,
    name: data.user.full_name
  };
}
