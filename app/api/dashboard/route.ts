import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/auth";
export async function GET() {
  try {
    const user = await requireUser();
    const db = await getDb();
    const [items,movements,employees] = await Promise.all([
      db.collection("items").find({}).sort({name:1}).toArray(),
      db.collection("movements").find({}).sort({createdAt:-1}).limit(300).toArray(),
      user.role==="admin" ? db.collection("users").find({role:"employee"},{projection:{name:1,email:1,active:1}}).sort({name:1}).toArray() : Promise.resolve([])
    ]);
    return NextResponse.json({
      user, items:items.map(i=>({...i,_id:i._id.toString()})),
      movements:movements.map(m=>({...m,_id:m._id.toString()})),
      employees:employees.map(e=>({id:e._id.toString(),name:e.name,email:e.email,active:e.active,role:e.role}))
    });
  } catch(e) { return NextResponse.json({error:e instanceof Error&&e.message==="UNAUTHORIZED"?"Please sign in.":"Unable to load dashboard."},{status:401}); }
}