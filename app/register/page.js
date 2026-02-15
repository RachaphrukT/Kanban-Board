"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '' });
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(form)
    });
    if (res.ok) {
      alert("สมัครสมาชิกสำเร็จ!");
      router.push('/login');
    } else {
      alert("ชื่อผู้ใช้ซ้ำ หรือเกิดข้อผิดพลาด");
    }
  };

  return (
    <div className="auth-container">
      <h1 className="auth-title">Register</h1>
      <form onSubmit={handleRegister} className="auth-form">
        <input 
          type="text" 
          className="auth-input"
          placeholder="Username" 
          onChange={e => setForm({...form, username: e.target.value})} 
          required 
        />
        <input 
          type="password" 
          className="auth-input"
          placeholder="Password" 
          onChange={e => setForm({...form, password: e.target.value})} 
          required 
        />
        <button type="submit" className="btn-register">สมัครสมาชิก</button>
      </form>
      <button 
        onClick={() => router.push('/login')} 
        className="btn-link"
      >
        ไปหน้า Login
      </button>
    </div>
);

}
