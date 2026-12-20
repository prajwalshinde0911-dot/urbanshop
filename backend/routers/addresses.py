import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from database import supabase
from auth_helper import get_current_user

router = APIRouter(prefix="/addresses", tags=["addresses"])


class AddressCreate(BaseModel):
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    pincode: str
    is_default: Optional[bool] = False


def validate(address: AddressCreate):
    if not re.fullmatch(r"\d{6}", address.pincode.strip()):
        raise HTTPException(status_code=400, detail="Pincode must be exactly 6 digits")
    if not address.line1.strip() or not address.city.strip() or not address.state.strip():
        raise HTTPException(status_code=400, detail="Address line 1, city and state are required")


def clear_defaults(user_id: str, except_id: Optional[str] = None):
    query = supabase.table("addresses").update({"is_default": False}).eq("user_id", user_id)
    if except_id:
        query = query.neq("id", except_id)
    query.execute()


@router.get("/")
def get_addresses(user=Depends(get_current_user)):
    return (
        supabase.table("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", desc=True)
        .order("created_at", desc=True)
        .execute()
        .data
    )


@router.post("/")
def create_address(address: AddressCreate, user=Depends(get_current_user)):
    validate(address)
    data = address.model_dump()
    data["user_id"] = user.id
    existing = supabase.table("addresses").select("id").eq("user_id", user.id).execute().data
    if not existing:
        data["is_default"] = True
    if data["is_default"]:
        clear_defaults(user.id)
    return supabase.table("addresses").insert(data).execute().data


@router.put("/{address_id}")
def update_address(address_id: str, address: AddressCreate, user=Depends(get_current_user)):
    validate(address)
    data = address.model_dump()
    if data["is_default"]:
        clear_defaults(user.id, address_id)
    response = (
        supabase.table("addresses")
        .update(data)
        .eq("id", address_id)
        .eq("user_id", user.id)
        .execute()
    )
    if not response.data:
        raise HTTPException(status_code=404, detail="Address not found")
    return response.data


@router.delete("/{address_id}")
def delete_address(address_id: str, user=Depends(get_current_user)):
    supabase.table("addresses").delete().eq("id", address_id).eq("user_id", user.id).execute()
    return {"message": "Address deleted"}