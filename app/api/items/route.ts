import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
export async function POST(req:Request) {
  try {
    const user = await requireUser();
    const body = await req.json();
    const name=String(body.name||"").trim(), sku=String(body.sku||"").trim();
    const quantity=Number(body.quantity), minStock=Number(body.minStock);
    if(!name || !Number.isFinite(quantity) || quantity<0 || !Number.isFinite(minStock) || minStock<0) return NextResponse.json({error:"Enter a valid product name and quantities."},{status:400});
    const db=await getDb();
    if(sku && await db.collection("items").findOne({sku})) return NextResponse.json({error:"That SKU already exists."},{status:409});
    const now=new Date();
    const result=await db.collection("items").insertOne({name,sku,category:String(body.category||"General"),unit:String(body.unit||"pcs"),quantity,minStock,createdAt:now,updatedAt:now,createdBy:user.id});
    if(quantity>0) await db.collection("movements").insertOne({itemId:result.insertedId,itemName:name,type:"in",quantity,note:"Opening stock",by:user.id,byName:user.name,createdAt:now});
    return NextResponse.json({ok:true,id:result.insertedId.toString()},{status:201});
  } catch(e) { return NextResponse.json({error:e instanceof Error&&e.message==="UNAUTHORIZED"?"Please sign in.":"Unable to add product."},{status:401}); }
}