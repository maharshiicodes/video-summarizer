'use client'
import { useState } from "react"
import { API_URL } from "../lib/api";
import axios from 'axios'
import Spinner from "./Spinner";
import {useRouter} from "next/navigation"
import { useAuthStore } from "../store/authStore";
import type { User } from "../lib/types";
import { redirect } from "next/navigation"



interface LoginProps{
  email: string;
  password: string;
}
export default function Login() {
  const router = useRouter()
  const [form, setForm] = useState<LoginProps>({ 'email': '', 'password': '' })
  const [submitting, setSubmitting] = useState<boolean>(false);
  const setUser = useAuthStore((s) => s.setUser)
  
  async function handleSubmit(e : React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_URL}/login`, form , { withCredentials: true })
      const data: User = res.data
      // console.log(data)
      if (res.status === 200) {
        setUser(data)
        router.replace('/dashboard')
      }
    } catch (e) {
      
      console.log(e)
    } finally {
      setSubmitting(false);
    }
    
  }
  
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-neutral-100">
      <form className="bg-white flex flex-col items-start gap-4 p-20 border border-neutral-300 border-2 w-100 h-120 rounded-xl hover:rounded-3xl shadow-md shadow-neutral-800 transition-all ease-out" onSubmit={handleSubmit}>
        <div className = ''>
          <h1 className = 'font-manrope text-2xl text-neutral-800 pb-2'>login to your account</h1>
        </div>
        <div className="flex flex-col gap-2 ">
          <label className='font-manrope text-neutral-800 text-md'>email</label>
          <input type="email" placeholder="enter your email" className="placeholder:text-neutral-400 border border-neutral-300 rounded-md p-2 focus:outline-none focus:border-neutral-400 text-neutral-800 font-manrope"
            onChange={ (e) => setForm({...form,email : e.target.value})} />
        </div>
        <div className="flex flex-col gap-2">
          <label className='font-manrope text-black text-md'>password</label>
          <input type="password" placeholder="enter your password" className="placeholder:text-neutral-400 border border-neutral-300 rounded-md p-2 focus:outline-none focus:border-neutral-400 text-neutral-800 font-manrope"
          onChange={ (e) => setForm({...form,password : e.target.value})}/>
        </div>
        <div className="bg-neutral-800 p-1 flex items-center justify-center rounded-sm active:scale-98 transition-all duration-300 ease-out">
          <button
            className="w-55 bg-neutral-800 h-10 rounded-sm border border-neutral-600"
          >
            <div className="font-manrope text-white text-center cursor-pointer">{submitting ? <div className = 'flex items-center justify-center'><Spinner/></div> : 'login'}</div>
          </button>
        </div>
        <div className = ''>
          <p className = 'text-neutral-500 text-center font-manrope'>don't have an account? <a className = 'text-black cursor-pointer border-b border-neutral-400' href='/register'>register</a></p>
        </div>
      </form>
    </div>
  )
}