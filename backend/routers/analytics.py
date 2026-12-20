from fastapi import APIRouter, Header, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from database import supabase
from auth_helper import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])

VALID_EVENTS = ("page_view", "product_view", "reseller_click")


class EventCreate(BaseModel):
    event_type: str
    product_id: Optional[str] = None


@router.post("/event")
def log_event(event: EventCreate, authorization: Optional[str] = Header(None)):
    if event.event_type not in VALID_EVENTS:
        raise HTTPException(status_code=400, detail="Invalid event type")

    user_id = None
    if authorization:
        try:
            token = authorization.replace("Bearer ", "")
            user_id = supabase.auth.get_user(token).user.id
        except Exception:
            user_id = None

    supabase.table("analytics_events").insert({
        "event_type": event.event_type,
        "product_id": event.product_id,
        "user_id": user_id,
    }).execute()
    return {"message": "Event logged"}


@router.get("/my-clicks")
def my_clicks(user=Depends(get_current_user)):
    events = (
        supabase.table("analytics_events")
        .select("product_id,created_at")
        .eq("user_id", user.id)
        .eq("event_type", "reseller_click")
        .order("created_at", desc=True)
        .limit(50)
        .execute()
        .data
    )
    ids = list({e["product_id"] for e in events if e["product_id"]})
    products = {}
    if ids:
        rows = supabase.table("products").select("id,title,images,price").in_("id", ids).execute().data
        products = {p["id"]: p for p in rows}
    return [
        {"clicked_at": e["created_at"], "product": products[e["product_id"]]}
        for e in events
        if e["product_id"] in products
    ]