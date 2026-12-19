import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(req:Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return NextResponse.json({error:"Email and password are required."},{status:400});
    const db = await getDb();
    const normalized = String(email).trim().toLowerCase();
    let user = await db.collection("users").findOne({email:normalized});
    // Provision the first administrator from Vercel environment variables.
    if (!user && normalized === process.env.ADMIN_EMAIL?.trim().toLowerCase() && process.env.ADMIN_PASSWORD) {
      const count = await db.collection("users").countDocuments({role:"admin"});
      if (count === 0 && password === process.env.ADMIN_PASSWORD) {
        const doc = {name:"Administrator",email:normalized,passwordHash:await bcrypt.hash(password,12),role:"admin",active:true,createdAt:new Date()};
        const result = await db.collection("users").insertOne(doc);
        user = {...doc,_id:result.insertedId};
      }
    }
    if (!user || !user.active || !(await bcrypt.compare(password,user.passwordHash))) return NextResponse.json({error:"Invalid email or password."},{status:401});
    await createSession({id:user._id.toString(),name:user.name,email:user.email,role:user.role});
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"Unable to sign in. Check database configuration."},{status:500}); }
}