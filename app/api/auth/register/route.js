import { db } from '@/lib/db';

export async function POST(req) {
  const { username, password } = await req.json();
  try {
  
    await db.execute('INSERT INTO users (username, password) VALUES (?, ?)', [username, password]);
    return Response.json({ message: "Registered successfully" }, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Username already exists" }, { status: 400 });
  }
}
