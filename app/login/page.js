"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
    const [form, setForm] = useState({ username: '', password: '' });
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(form)
        });
        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('userId', data.id);
            localStorage.setItem('username', data.username);
            router.push('/dashboard');
        } else {
            alert("Username หรือ Password ไม่ถูกต้อง");
        }
    };

    return (
    <div className="auth-container">
        <h1 className="auth-title">Login</h1>
        <form onSubmit={handleLogin} className="auth-form">
            <input 
                type="text" 
                className="auth-input"
                placeholder="Username" 
                onChange={e => setForm({ ...form, username: e.target.value })} 
                required 
            />
            <input 
                type="password" 
                className="auth-input"
                placeholder="Password" 
                onChange={e => setForm({ ...form, password: e.target.value })} 
                required 
            />
            <button type="submit" className="btn-login">เข้าสู่ระบบ</button>
        </form>
        <button 
            onClick={() => router.push('/register')} 
            className="btn-link"
        >
            ยังไม่มีบัญชี? สมัครที่นี่
        </button>
    </div>
);
}