import { NextRequest, NextResponse } from "next/server";
import { listAllTemplates } from "@/lib/templatesApi";
import { getServerSupabase } from "@/lib/supabaseServer";

export async function GET() {
  try {
    const templates = await listAllTemplates();
    return NextResponse.json({ templates });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load templates";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, category, price, status, is_public, description } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const supabase = getServerSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("templates")
      .insert({
        title,
        description: description || null,
        category: category || null,
        price: Number(price || 0),
        status: status || "draft",
        is_public: Boolean(is_public),
        data_json: {},
      })
      .select("id")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to create template");
    }

    return NextResponse.json({ ok: true, id: data.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
