'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
export default function Login() { const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false); const router=useRouter();
 async function submit(e:FormEvent){e.preventDefault();setError('');if(!supabase){setError('Supabase is not configured yet. Add your project URL and anon key to .env.local.');return;}setBusy(true);const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error){setError(error.message);return;}router.push('/dashboard');}
 return <main className="auth-wrap"><Link href="/" className="back">← Home</Link><section className="auth-card"><div className="ornament">✦ ଶୁଭ ବିବାହ ✦</div><div className="eyebrow">WEST FILMMAKER STUDIO</div><h1>Welcome <em>back.</em></h1><p>Sign in to manage your wedding invitations.</p><form onSubmit={submit}><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" required/><button className="button primary full" disabled={busy}>{busy?'Signing in…':'Sign in to dashboard'}</button></form>{error&&<div className="error">{error}</div>}<small>Admin access only. Create your admin user in Supabase first.</small></section></main>; }
