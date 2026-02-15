import { db } from '@/lib/db';

export async function POST(req) {
  const { username, password } = await req.json();
  const [users] = await db.execute('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
  
  if (users.length > 0) {
    return Response.json({ id: users[0].id, username: users[0].username });
  }
  return Response.json({ error: "Invalid credentials" }, { status: 401 });
}
