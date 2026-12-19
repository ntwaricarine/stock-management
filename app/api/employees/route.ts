import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
export async function POST(req:Request) {
  try {
    await requireAdmin();
    const body=await req.json(),name=String(body.name||"").trim(),email=String(body.email||"").trim().toLowerCase(),password=String(body.password||"");
    if(!name||!email.includes("@")||password.length<8) return NextResponse.json({error:"Enter a name, valid email and password of at least 8 characters."},{status:400});
    const db=await getDb();
    if(await db.collection("users").findOne({email})) return NextResponse.json({error:"An account with this email already exists."},{status:409});
    await db.collection("users").insertOne({name,email,passwordHash:await bcrypt.hash(password,12),role:"employee",active:true,createdAt:new Date()});
    return NextResponse.json({ok:true},{status:201});
  } catch(e) { return NextResponse.json({error:e instanceof Error&&e.message==="FORBIDDEN"?"Admin access required.":"Please sign in as administrator."},{status:403}); }
}
export async function PATCH(req:Request) {
  try {
    await requireAdmin();
    const {id,active}=await req.json();
    if(!ObjectId.isValid(id)||typeof active!=="boolean") return NextResponse.json({error:"Invalid employee update."},{status:400});
    const db=await getDb();
    await db.collection("users").updateOne({_id:new ObjectId(id),role:"employee"},{$set:{active,updatedAt:new Date()}});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Admin access required."},{status:403}); }
}