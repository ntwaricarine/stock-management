import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
export async function POST(req:Request) {
  const session=await requireUser().catch(()=>null);
  if(!session) return NextResponse.json({error:"Please sign in."},{status:401});
  try {
    const body=await req.json(), quantity=Number(body.quantity), type=body.type;
    if(!ObjectId.isValid(body.itemId)||!Number.isInteger(quantity)||quantity<=0||!["in","out"].includes(type)) return NextResponse.json({error:"Enter a valid item, movement type and whole-number quantity."},{status:400});
    const db=await getDb(), items=db.collection("items"), movements=db.collection("movements");
    const item=await items.findOne({_id:new ObjectId(body.itemId)});
    if(!item) return NextResponse.json({error:"Product not found."},{status:404});
    if(type==="out" && item.quantity<quantity) return NextResponse.json({error:"Not enough stock available."},{status:400});
    const delta=type==="in"?quantity:-quantity;
    const changed=await items.updateOne({_id:item._id,quantity:item.quantity},{$inc:{quantity:delta},$set:{updatedAt:new Date()}});
    if(changed.modifiedCount!==1) return NextResponse.json({error:"Stock changed at the same time. Refresh and try again."},{status:409});
    await movements.insertOne({itemId:item._id,itemName:item.name,type,quantity,note:String(body.note||"").trim(),by:session.id,byName:session.name,createdAt:new Date()});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Unable to save stock movement."},{status:500}); }
}