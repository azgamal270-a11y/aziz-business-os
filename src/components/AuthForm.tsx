import { useState } from 'react'
import { supabase } from '../lib/supabase'

export function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)

    const result = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })

    if (result.error) {
      setMessage(`تعذّر إكمال العملية: ${result.error.message}`)
    } else if (isSignUp) {
      setMessage('تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيده ثم سجّل الدخول.')
    }
    setIsSubmitting(false)
  }

  return (
    <main className="auth-page" dir="rtl">
      <section className="auth-card">
        <a className="brand auth-brand" href="#home"><span className="brand-mark">a.</span><span>aziz<span className="brand-light">/os</span></span></a>
        <p className="eyebrow">مساحة عملك تبدأ هنا</p>
        <h1>{isSignUp ? 'أنشئ حسابك' : 'مرحباً بعودتك'}</h1>
        <p className="auth-intro">{isSignUp ? 'أنشئ حساباً للبدء بتنظيم أعمالك.' : 'سجّل الدخول إلى مساحة عملك في AZIZ Business OS.'}</p>
        <form onSubmit={handleAuth} className="auth-form">
          <label>البريد الإلكتروني<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
          <label>كلمة المرور<input type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          <button className="primary-button auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'جارٍ المعالجة…' : isSignUp ? 'إنشاء حساب' : 'تسجيل الدخول'}</button>
        </form>
        {message && <p className="auth-message" role="status">{message}</p>}
        <button className="auth-toggle" type="button" onClick={() => { setIsSignUp(!isSignUp); setMessage('') }}>{isSignUp ? 'لديك حساب؟ سجّل الدخول' : 'ليس لديك حساب؟ أنشئ حساباً'}</button>
      </section>
    </main>
  )
}
